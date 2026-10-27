// ── PARTNERS ADMIN FACADE (staff) ────────────────────────────────────────────
// Back-office view of investor / partner accounts and the assignments that tie a
// partner (and an occupier/applicant) to a property. Reads & writes live
// Supabase when SUPABASE_ENABLED and the tables exist (migrations 0009 + 0010);
// otherwise falls back to the sample directory. Writes degrade gracefully.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as demo from "@/lib/data/partners";

export const PARTNER_TYPES = ["development", "institutional", "investor"];
export { PARTNER_TYPE_LABEL, DOC_CATEGORIES } from "@/lib/data/partners";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

function demoPartners() {
  return demo.ADMIN_PARTNERS.map((p) => {
    const props = p.propertyIds.map((id) => demo.getProperty(id)).filter(Boolean);
    return {
      id: p.id, name: p.name, type: p.type, contact: p.contact, email: p.email, since: p.since,
      propertyCount: props.length,
      value: props.reduce((a, x) => a + (x.currentValue || 0), 0),
      income: props.reduce((a, x) => a + (x.incomeToDate || 0), 0),
    };
  });
}

export async function getPartners() {
  if (!SUPABASE_ENABLED) return demoPartners();
  try {
    const supabase = await sb();
    const { data, error } = await supabase
      .from("partners")
      .select("id, name, type, contact, email, since, partner_properties(current_value, income_to_date, homes(units(current_value)))");
    // Live backend: real rows only — an empty table is a real empty state, not a
    // cue to show fabricated partners. Demo data would mislead staff (and the
    // summary tiles would sum invented figures).
    if (error) return [];
    return (data || []).map((p) => {
      // Count individual units and sum their value — a development with units rolls
      // up from them; a unit-less one falls back to its development-level figure.
      let propertyCount = 0, value = 0, income = 0;
      for (const pp of p.partner_properties || []) {
        income += Number(pp.income_to_date) || 0;
        const units = pp.homes?.units || [];
        if (units.length) {
          propertyCount += units.length;
          value += units.reduce((a, u) => a + (Number(u.current_value) || 0), 0);
        } else {
          propertyCount += 1;
          value += Number(pp.current_value) || 0;
        }
      }
      return { id: p.id, name: p.name, type: p.type, contact: p.contact, email: p.email, since: p.since, propertyCount, value, income };
    });
  } catch { return []; }
}

export async function getPartner(id) {
  const fromDemo = () => {
    const p = demo.ADMIN_PARTNERS.find((x) => x.id === id);
    if (!p) return null;
    return { ...p, properties: p.propertyIds.map((pid) => demo.getProperty(pid)).filter(Boolean).map(mapDemoProp) };
  };
  if (!SUPABASE_ENABLED) return fromDemo();
  try {
    const supabase = await sb();
    const { data } = await supabase
      .from("partners")
      .select("*, partner_properties(*, homes(name, town, county, units(id, label, rent, option, current_value, projected_value, occupier, status, sort, home_types(name))))")
      .eq("id", id)
      .maybeSingle();
    // Live backend: a missing row is genuinely "not found" — never substitute a
    // demo partner, which would show invented figures under a real id.
    if (!data) return null;
    const num = (v) => (v == null ? null : Number(v));
    // Flat per-unit list across all the partner's developments, for the admin
    // detail table (unit, type, development, rent, option, current/projected value).
    // A development with no units yet contributes one fallback row.
    const units = [];
    for (const pp of data.partner_properties || []) {
      const devName = pp.homes?.name || pp.home_id;
      const us = (pp.homes?.units || []).slice().sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
      if (us.length) {
        for (const u of us) {
          const t = Array.isArray(u.home_types) ? u.home_types[0] : u.home_types;
          units.push({
            id: u.id, label: u.label || "", typeName: t?.name || "", development: devName, developmentId: pp.home_id,
            occupier: u.occupier || null, status: u.status || "available",
            rent: num(u.rent), option: num(u.option), currentValue: num(u.current_value), projectedValue: num(u.projected_value),
          });
        }
      } else {
        units.push({
          id: pp.home_id, label: "—", typeName: "—", development: devName, developmentId: pp.home_id,
          occupier: pp.occupier_name || null, status: pp.occupancy_status || "available",
          rent: num(pp.monthly_rent), option: num(pp.monthly_option_fee), currentValue: num(pp.current_value), projectedValue: num(pp.projected_value),
        });
      }
    }
    return {
      id: data.id, name: data.name, type: data.type, contact: data.contact, email: data.email, since: data.since,
      units,
      properties: (data.partner_properties || []).map((pp) => {
        // Value + unit count roll up from the development's units (fallback to the
        // development-level figure for a unit-less property).
        const us = pp.homes?.units || [];
        const currentValue = us.length
          ? us.reduce((a, u) => a + (Number(u.current_value) || 0), 0)
          : (Number(pp.current_value) || 0);
        return {
          id: pp.home_id, name: pp.homes?.name || pp.home_id, town: pp.homes?.town, county: pp.homes?.county,
          currentValue, incomeToDate: Number(pp.income_to_date) || 0, occupier: pp.occupier_name || null,
          unitCount: us.length || 1,
        };
      }),
    };
  } catch { return null; }
}

function mapDemoProp(x) {
  return { id: x.id, name: x.name, town: x.town, county: x.county, currentValue: x.currentValue, incomeToDate: x.incomeToDate, occupier: x.occupier };
}

// Invite a partner: create the auth user (magic link) + seed the directory row.
export async function invitePartner({ name = "", type = "development", contact = "", email } = {}) {
  const clean = (email || "").trim().toLowerCase();
  if (!name.trim()) return { ok: false, error: "Enter the partner / fund name." };
  if (!clean || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return { ok: false, error: "Enter a valid email address." };
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const emailRedirectTo = typeof window !== "undefined" ? `${window.location.origin}/auth/confirm?next=${encodeURIComponent("/partner")}` : undefined;
    const { error } = await supabase.auth.signInWithOtp({
      email: clean,
      options: { shouldCreateUser: true, data: { first_name: contact.split(" ")[0] || name, last_name: contact.split(" ").slice(1).join(" ") }, emailRedirectTo },
    });
    if (error) return { ok: false, error: error.message };
    await supabase.from("partners").insert({ name: name.trim(), type, contact: contact.trim(), email: clean }).then(() => {}, () => {});
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Assign a partner to a property with rent-to-own income terms.
export async function assignPartnerToProperty(partnerId, homeId, terms = {}) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const num = (v) => (v === "" || v == null ? null : Number(v));
    const str = (v) => (v === "" || v == null ? null : String(v).trim());
    const { error } = await supabase.from("partner_properties").upsert({
      partner_id: partnerId, home_id: homeId,
      monthly_rent: num(terms.monthlyRent), monthly_option_fee: num(terms.monthlyOptionFee), upfront_payment: num(terms.upfrontPayment),
      income_to_date: num(terms.incomeToDate), expected_income: num(terms.expectedIncome),
      current_value: num(terms.currentValue), projected_value: num(terms.projectedValue), yield_pct: num(terms.yieldPct),
      term_months: num(terms.termMonths), occupancy_status: terms.occupancyStatus || "available",
      loan_amount: num(terms.loanAmount), start_date: str(terms.startDate),
      // occupier_name intentionally not written here — occupiers are per-unit now
      // (units.occupier / occupier_profile_id), not a development-level field.
    }, { onConflict: "partner_id,home_id" });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

export async function unassignPartnerFromProperty(partnerId, homeId) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const { error } = await supabase.from("partner_properties").delete().eq("partner_id", partnerId).eq("home_id", homeId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Occupier stage → occupancy status shown to the partner.
const STAGE_STATUS = { preparing: "reserved", approved: "reserved", "moved-in": "occupied", purchased: "purchased" };

// Assign an applicant (customer) as the occupier of a property. Sets the
// applicant's own lifecycle AND snapshots occupier name + occupancy status onto
// partner_properties, partners never read profiles/lifecycle directly.
export async function assignApplicantToProperty(homeId, profileId) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const { error } = await supabase.from("customer_lifecycle")
      .update({ assigned_home_id: homeId, assigned_property_label: null })
      .eq("profile_id", profileId);
    if (error) return { ok: false, error: error.message };
    const [{ data: prof }, { data: lc }] = await Promise.all([
      supabase.from("profiles").select("first_name, last_name").eq("id", profileId).maybeSingle(),
      supabase.from("customer_lifecycle").select("stage").eq("profile_id", profileId).maybeSingle(),
    ]);
    const name = `${prof?.first_name || ""} ${prof?.last_name || ""}`.trim() || "Occupier";
    const status = STAGE_STATUS[lc?.stage] || "reserved";
    await supabase.from("partner_properties")
      .update({ occupier_name: name, occupancy_status: status })
      .eq("home_id", homeId)
      .then(() => {}, () => {});
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// ── Partner documents (staff manage the data room) ───────────────────────────
export async function getPartnerDocuments(partnerId) {
  if (!SUPABASE_ENABLED) return [];
  try {
    const supabase = await sb();
    const { data } = await supabase.from("partner_documents")
      .select("id, title, category, doc_date, home_id, size, storage_path")
      .eq("partner_id", partnerId).order("doc_date", { ascending: false });
    return (data || []).map((d) => ({ id: d.id, title: d.title, category: d.category, date: d.doc_date, homeId: d.home_id, size: d.size, storagePath: d.storage_path }));
  } catch { return []; }
}

// Upload a file to the private partner-docs bucket and record it.
export async function uploadPartnerDocument(partnerId, { file, title, category, homeId = null } = {}) {
  if (!file) return { ok: false, error: "Choose a file." };
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const clean = (file.name || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${partnerId}/${homeId || "portfolio"}/${Date.now()}-${clean}`;
    const { error: upErr } = await supabase.storage.from("partner-docs").upload(path, file, { upsert: false });
    if (upErr) return { ok: false, error: upErr.message };
    const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const { error: insErr } = await supabase.from("partner_documents").insert({
      partner_id: partnerId, home_id: homeId, title: (title || file.name).trim(), category: category || "Other documents", storage_path: path, size,
    });
    if (insErr) return { ok: false, error: insErr.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

export async function deletePartnerDocument(id, storagePath) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    if (storagePath) await supabase.storage.from("partner-docs").remove([storagePath]).then(() => {}, () => {});
    const { error } = await supabase.from("partner_documents").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// ── Property documents (staff add a property's agreements) ───────────────────
// Written to partner_documents against the home's owner (partner). Owner sees
// them in their data room; tenant_visible ones also show to the assigned tenant.
export async function getPropertyDocuments(homeId) {
  if (!SUPABASE_ENABLED) return [];
  try {
    const supabase = await sb();
    const { data } = await supabase.from("partner_documents")
      .select("id, title, category, doc_date, size, storage_path, tenant_visible, partner_id")
      .eq("home_id", homeId).order("doc_date", { ascending: false });
    return (data || []).map((d) => ({ id: d.id, title: d.title, category: d.category, date: d.doc_date, size: d.size, storagePath: d.storage_path, tenantVisible: d.tenant_visible }));
  } catch { return []; }
}

export async function uploadPropertyDocument(homeId, { file, title, category, tenantVisible = false } = {}) {
  if (!file) return { ok: false, error: "Choose a file." };
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    // The document belongs to the home's owner (partner).
    const { data: pp } = await supabase.from("partner_properties").select("partner_id").eq("home_id", homeId).maybeSingle();
    if (!pp?.partner_id) return { ok: false, error: "Assign an owner to this property first (Programme assignment)." };
    const clean = (file.name || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    // Tenant-visible files go under a /tenant/ subfolder the tenant can read.
    const path = tenantVisible
      ? `${pp.partner_id}/${homeId}/tenant/${Date.now()}-${clean}`
      : `${pp.partner_id}/${homeId}/${Date.now()}-${clean}`;
    const { error: upErr } = await supabase.storage.from("partner-docs").upload(path, file, { upsert: false });
    if (upErr) return { ok: false, error: upErr.message };
    const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const { error: insErr } = await supabase.from("partner_documents").insert({
      partner_id: pp.partner_id, home_id: homeId, title: (title || file.name).trim(), category: category || "Other documents",
      storage_path: path, size, tenant_visible: !!tenantVisible,
    });
    if (insErr) return { ok: false, error: insErr.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// ── Unit documents (staff add a specific unit's agreements) ──────────────────
// Attached to one unit (partner_documents.unit_id). Owner sees them in their data
// room; tenant_visible ones show to THAT unit's occupier only (not the whole dev).
export async function getUnitDocuments(unitId) {
  if (!unitId || !SUPABASE_ENABLED) return [];
  try {
    const supabase = await sb();
    const { data } = await supabase.from("partner_documents")
      .select("id, title, category, doc_date, size, storage_path, tenant_visible")
      .eq("unit_id", unitId).order("doc_date", { ascending: false });
    return (data || []).map((d) => ({ id: d.id, title: d.title, category: d.category, date: d.doc_date, size: d.size, storagePath: d.storage_path, tenantVisible: d.tenant_visible }));
  } catch { return []; }
}

export async function uploadUnitDocument(homeId, unitId, { file, title, category, tenantVisible = false } = {}) {
  if (!file) return { ok: false, error: "Choose a file." };
  if (!unitId) return { ok: false, error: "Save the property first so the unit exists, then add its documents." };
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    // The document belongs to the home's owner (partner); tenant-visible unit files
    // go under /units/<unitId>/tenant/ so the per-unit storage policy can scope them.
    const { data: pp } = await supabase.from("partner_properties").select("partner_id").eq("home_id", homeId).maybeSingle();
    if (!pp?.partner_id) return { ok: false, error: "Assign an owner to this property first (Programme assignment)." };
    const clean = (file.name || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    const base = `${pp.partner_id}/${homeId}/units/${unitId}`;
    const path = tenantVisible ? `${base}/tenant/${Date.now()}-${clean}` : `${base}/${Date.now()}-${clean}`;
    const { error: upErr } = await supabase.storage.from("partner-docs").upload(path, file, { upsert: false });
    if (upErr) return { ok: false, error: upErr.message };
    const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const { error: insErr } = await supabase.from("partner_documents").insert({
      partner_id: pp.partner_id, home_id: homeId, unit_id: unitId, title: (title || file.name).trim(),
      category: category || "Other documents", storage_path: path, size, tenant_visible: !!tenantVisible,
    });
    if (insErr) return { ok: false, error: insErr.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Owner + occupier per home, for the admin properties list (at-a-glance).
export async function getPropertyOwners() {
  if (!SUPABASE_ENABLED) {
    const m = {};
    demo.ADMIN_PARTNERS.forEach((p) => p.propertyIds.forEach((id) => {
      m[id] = { owner: p.name, occupier: demo.getProperty(id)?.occupier || null };
    }));
    return m;
  }
  try {
    const supabase = await sb();
    const { data } = await supabase.from("partner_properties").select("home_id, occupier_name, partners(name)");
    const m = {};
    (data || []).forEach((r) => { m[r.home_id] = { owner: r.partners?.name || null, occupier: r.occupier_name || null }; });
    return m;
  } catch { return {}; }
}

export async function getPropertyAssignment(homeId) {
  if (!SUPABASE_ENABLED) {
    const p = demo.ADMIN_PARTNERS.find((x) => x.propertyIds.includes(homeId));
    const prop = demo.getProperty(homeId);
    return { partnerId: p?.id || null, partnerName: p?.name || null, occupierName: prop?.occupier || null, terms: {} };
  }
  try {
    const supabase = await sb();
    const { data } = await supabase.from("partner_properties")
      .select("partner_id, occupier_name, occupancy_status, monthly_rent, monthly_option_fee, upfront_payment, income_to_date, expected_income, current_value, projected_value, yield_pct, loan_amount, term_months, start_date, partners(name)")
      .eq("home_id", homeId).maybeSingle();
    const t = (v) => (v == null ? "" : String(v));
    return {
      partnerId: data?.partner_id || null,
      partnerName: data?.partners?.name || null,
      occupierName: data?.occupier_name || null,
      terms: data ? {
        monthlyRent: t(data.monthly_rent), monthlyOptionFee: t(data.monthly_option_fee), upfrontPayment: t(data.upfront_payment),
        incomeToDate: t(data.income_to_date), expectedIncome: t(data.expected_income),
        currentValue: t(data.current_value), projectedValue: t(data.projected_value), yieldPct: t(data.yield_pct),
        loanAmount: t(data.loan_amount), termMonths: t(data.term_months) || "48",
        startDate: data.start_date || "", occupancyStatus: data.occupancy_status || "available",
        occupierName: data.occupier_name || "",
      } : {},
    };
  } catch { return { partnerId: null, partnerName: null, occupierName: null, terms: {} }; }
}
