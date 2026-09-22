// ── PARTNERS ADMIN FACADE (staff) ────────────────────────────────────────────
// Back-office view of investor / development partners and the assignments that
// tie a partner (and an applicant) to a property. Mirrors lib/admin.js: reads &
// writes the real Supabase backend (migration 0009) when SUPABASE_ENABLED and
// the tables exist, otherwise falls back to the sample directory so the admin
// screens are navigable and demoable now. Writes degrade gracefully: if the
// partner tables aren't migrated yet, they return a friendly error rather than
// throwing, and the UI explains that assignment persists once 0009 is applied.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as demo from "@/lib/data/partners";

export const PARTNER_TYPES = ["capital", "development", "investor"];
export { PARTNER_TYPE_LABEL } from "@/lib/data/partners";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// Portfolio value + committed capital per partner, from the sample data.
function demoPartners() {
  return demo.ADMIN_PARTNERS.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    contact: p.contact,
    email: p.email,
    since: p.since,
    propertyCount: p.propertyIds.length,
    committed: p.committed,
  }));
}

export async function getPartners() {
  if (!SUPABASE_ENABLED) return demoPartners();
  try {
    const supabase = await sb();
    const { data, error } = await supabase
      .from("partners")
      .select("id, name, type, contact, email, since, partner_properties(committed)");
    if (error || !data) return demoPartners();
    if (data.length === 0) return demoPartners();
    return data.map((p) => ({
      id: p.id, name: p.name, type: p.type, contact: p.contact, email: p.email, since: p.since,
      propertyCount: (p.partner_properties || []).length,
      committed: (p.partner_properties || []).reduce((a, x) => a + (Number(x.committed) || 0), 0),
    }));
  } catch { return demoPartners(); }
}

export async function getPartner(id) {
  if (!SUPABASE_ENABLED) {
    const p = demo.ADMIN_PARTNERS.find((x) => x.id === id);
    if (!p) return null;
    return { ...p, properties: p.propertyIds.map((pid) => demo.getProperty(pid)).filter(Boolean) };
  }
  try {
    const supabase = await sb();
    const { data } = await supabase
      .from("partners")
      .select("*, partner_properties(*, homes(name, town, county))")
      .eq("id", id)
      .maybeSingle();
    if (!data) {
      const p = demo.ADMIN_PARTNERS.find((x) => x.id === id);
      return p ? { ...p, properties: p.propertyIds.map((pid) => demo.getProperty(pid)).filter(Boolean) } : null;
    }
    return {
      id: data.id, name: data.name, type: data.type, contact: data.contact, email: data.email, since: data.since,
      properties: (data.partner_properties || []).map((pp) => ({
        id: pp.home_id, name: pp.homes?.name || pp.home_id, town: pp.homes?.town, county: pp.homes?.county,
        capital: { committed: Number(pp.committed) || 0, ownershipPct: Number(pp.ownership_pct) || 0 },
      })),
    };
  } catch {
    const p = demo.ADMIN_PARTNERS.find((x) => x.id === id);
    return p ? { ...p, properties: p.propertyIds.map((pid) => demo.getProperty(pid)).filter(Boolean) } : null;
  }
}

// Invite a partner: creates the partner directory row and emails a magic link,
// then a staff step flips their auth role to 'partner' (see supabase/grant-partner.sql).
export async function invitePartner({ name = "", type = "capital", contact = "", email } = {}) {
  const clean = (email || "").trim().toLowerCase();
  if (!name.trim()) return { ok: false, error: "Enter the partner / fund name." };
  if (!clean || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return { ok: false, error: "Enter a valid email address." };
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const emailRedirectTo = typeof window !== "undefined"
      ? `${window.location.origin}/auth/confirm?next=${encodeURIComponent("/partner")}`
      : undefined;
    // Create the auth user + send the link. The partner row + role grant are
    // completed by staff (grant-partner.sql) once the person exists.
    const { error } = await supabase.auth.signInWithOtp({
      email: clean,
      options: { shouldCreateUser: true, data: { first_name: contact.split(" ")[0] || name, last_name: contact.split(" ").slice(1).join(" ") }, emailRedirectTo },
    });
    if (error) return { ok: false, error: error.message };
    // Best-effort: seed the partner directory row (needs the partners table).
    await supabase.from("partners").insert({ name: name.trim(), type, contact: contact.trim(), email: clean }).then(() => {}, () => {});
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Assign a partner to a property with capital terms.
export async function assignPartnerToProperty(partnerId, homeId, terms = {}) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const num = (v) => (v === "" || v == null ? null : Number(v));
    const { error } = await supabase.from("partner_properties").upsert({
      partner_id: partnerId, home_id: homeId,
      committed: num(terms.committed), deployed: num(terms.deployed),
      ownership_pct: num(terms.ownershipPct), projected_yield_pct: num(terms.projectedYieldPct),
      term_months: num(terms.termMonths), build_status: terms.buildStatus || "in-construction",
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

// Stage → a coarse journey progress %, matching the applicant journey bar.
const STAGE_PROGRESS = { preparing: 25, approved: 60, "moved-in": 100, purchased: 100 };

// Assign an applicant (customer profile) to a property. Two writes:
//   1) customer_lifecycle.assigned_home_id — so the applicant sees it in their
//      own account (existing model).
//   2) a name/stage snapshot onto partner_properties for that home — so the
//      partner sees WHO is assigned and their stage WITHOUT ever reading the
//      applicant's profiles/lifecycle rows (keeps PII private to Homely).
export async function assignApplicantToProperty(homeId, profileId) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const { error } = await supabase.from("customer_lifecycle")
      .update({ assigned_home_id: homeId, assigned_property_label: null })
      .eq("profile_id", profileId);
    if (error) return { ok: false, error: error.message };

    // Build the partner-facing snapshot from the applicant's record (staff can
    // read both under RLS) and stamp it on every partner_properties row for the home.
    const [{ data: prof }, { data: lc }] = await Promise.all([
      supabase.from("profiles").select("first_name, last_name").eq("id", profileId).maybeSingle(),
      supabase.from("customer_lifecycle").select("stage, move_in_date").eq("profile_id", profileId).maybeSingle(),
    ]);
    const name = `${prof?.first_name || ""} ${prof?.last_name || ""}`.trim() || "Assigned applicant";
    const stage = lc?.stage || "preparing";
    await supabase.from("partner_properties")
      .update({ applicant_name: name, applicant_stage: stage, applicant_progress: STAGE_PROGRESS[stage] ?? 0, applicant_move_in: lc?.move_in_date || null })
      .eq("home_id", homeId)
      .then(() => {}, () => {}); // best-effort: no partner assigned yet is fine
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Which partner (if any) is assigned to a given property, for the property editor.
export async function getPropertyAssignment(homeId) {
  if (!SUPABASE_ENABLED) {
    const p = demo.ADMIN_PARTNERS.find((x) => x.propertyIds.includes(homeId));
    const prop = demo.getProperty(homeId);
    return { partnerId: p?.id || null, partnerName: p?.name || null, applicantName: prop?.applicant?.name || null };
  }
  try {
    const supabase = await sb();
    const { data } = await supabase.from("partner_properties").select("partner_id, applicant_name, partners(name)").eq("home_id", homeId).maybeSingle();
    return { partnerId: data?.partner_id || null, partnerName: data?.partners?.name || null, applicantName: data?.applicant_name || null };
  } catch { return { partnerId: null, partnerName: null, applicantName: null }; }
}
