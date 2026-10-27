// ── PARTNER FACADE (read, partner-facing) ────────────────────────────────────
// Reads the live Supabase backend when SUPABASE_ENABLED and the partner tables
// exist (migrations 0009 + 0010). The sample portfolio in lib/data/partners.js
// is only ever shown when the backend is off (prototype mode) or to STAFF
// previewing the portal — never to a real partner. A real, provisioned partner
// only ever sees their own rows (RLS: partners.auth_user_id = auth.uid()); with
// nothing assigned, or on a read error, they get a genuine empty state, never
// another partner's sample data.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as demo from "@/lib/data/partners";

export {
  PARTNER_TYPE_LABEL, STATUS_META, DOC_CATEGORIES, MILESTONE_TYPE_LABEL,
  portfolioKpis, allSchedule, upcomingMilestones, getProperty, ltvSeries, allocationByCounty, cashflow,
  MGMT_FEE_PCT, LOAN_RATE_PCT,
} from "@/lib/data/partners";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

function demoContext() {
  return { partner: demo.DEMO_PARTNER, properties: demo.PROPERTIES, documents: demo.DOCUMENTS, activity: demo.ACTIVITY, source: "sample" };
}

const SCHED_STATUS = { paid: "received", received: "received", due: "due", scheduled: "upcoming", upcoming: "upcoming", missed: "due" };
const byDate = (a, b) => (a.due_date < b.due_date ? -1 : 1);

function toProperty(pp) {
  const h = pp.homes || {};
  const num = (v) => (v == null ? 0 : Number(v));
  // Per-unit list for multi-unit developments — the individual units (private
  // `units` table, RLS-scoped to the partner's own developments). Beds / size /
  // type name come from the unit's unit type (home_types), joined through.
  const units = (h.units || [])
    .slice().sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map((u) => {
      const t = Array.isArray(u.home_types) ? u.home_types[0] : u.home_types; // the unit's type
      return {
        id: u.id,
        name: u.label || t?.name || "",
        // Single-home units have no unit type — fall back to the home's own specs.
        beds: t?.beds || h.beds || "", propertyType: t?.property_type || h.property_type || "",
        sizeSqm: t?.size_sqm != null ? Number(t.size_sqm) : (h.size_sqm != null ? Number(h.size_sqm) : null),
        status: u.status || "available",
        rent: u.rent != null ? Number(u.rent) : null,
        option: u.option != null ? Number(u.option) : null,
        occupier: u.occupier || null, image: null,
        currentValue: u.current_value != null ? Number(u.current_value) : null,
        projectedValue: u.projected_value != null ? Number(u.projected_value) : null,
      };
    });

  // Units are the source of truth for value: when a development has any per-unit
  // valuations, its current/projected value is the sum of its units. Single-let
  // homes (no units) and developments with no unit values yet fall back to the
  // development-level partner_properties figure. Each partner's portfolio value
  // and the overall managed-portfolio totals then roll up from here via
  // portfolioKpis, which sums per development.
  const hasUnitValues = units.some((u) => u.currentValue != null || u.projectedValue != null);
  const sumUnits = (key) => units.reduce((a, u) => a + (u[key] || 0), 0);
  const currentValue = hasUnitValues ? sumUnits("currentValue") : num(pp.current_value);
  const projectedValue = hasUnitValues ? sumUnits("projectedValue") : num(pp.projected_value);

  // Monthly income rolls up from the units too: a development's contracted monthly
  // income is the rent + option fee of its OCCUPIED units (occupier set — the same
  // "occupied" signal the portal uses elsewhere). Vacant units earn nothing, so
  // they don't inflate it. Single-let homes / developments with no per-unit rents
  // fall back to the development-level partner_properties figure.
  const hasUnitRents = units.some((u) => u.rent != null || u.option != null);
  const occupiedUnits = units.filter((u) => u.occupier);
  const sumOccupied = (key) => occupiedUnits.reduce((a, u) => a + (u[key] || 0), 0);
  const monthlyRent = hasUnitRents ? sumOccupied("rent") : num(pp.monthly_rent);
  const monthlyOptionFee = hasUnitRents ? sumOccupied("option") : num(pp.monthly_option_fee);
  // Partner-entered financing (their own private table). To-one embed → object/array.
  const fin = Array.isArray(pp.partner_property_financials) ? pp.partner_property_financials[0] : pp.partner_property_financials;
  const numOrNull = (v) => (v == null ? null : Number(v));
  return {
    id: pp.home_id,
    partnerPropertyId: pp.id,
    name: h.name || pp.home_id,
    town: h.town || "",
    county: h.county || "",
    type: h.property_type || "",
    beds: h.beds || "",
    photo: h.photo || null,
    tone: h.tone || "#EAF1EC",
    status: pp.occupancy_status || "occupied",
    // Dev-level occupier is less meaningful once units carry their own; for a
    // single-unit home, surface that unit's occupier.
    occupier: pp.occupier_name || (units.length === 1 ? units[0].occupier : null),
    units,
    monthlyRent,
    monthlyOptionFee,
    upfrontPayment: num(pp.upfront_payment),
    incomeToDate: num(pp.income_to_date),
    expectedIncome: num(pp.expected_income),
    currentValue,
    projectedValue,
    loanAmount: num(pp.loan_amount),
    equity: numOrNull(fin?.equity),
    debt: numOrNull(fin?.debt),
    pricePaid: numOrNull(fin?.price_paid),
    yieldPct: num(pp.yield_pct),
    termMonths: pp.term_months || 36,
    startDate: pp.start_date || null,
    lastUpdate: pp.updated_at || null,
    milestones: (pp.partner_milestones || [])
      .slice().sort(byDate)
      .map((m) => ({ id: m.id, type: m.mtype || "valuation", label: m.label, date: m.due_date, status: m.status })),
    paymentSchedule: (pp.partner_payments || [])
      .slice().sort(byDate)
      .map((s) => ({ id: s.id, date: s.due_date, label: s.label, amount: Number(s.amount), status: SCHED_STATUS[s.status] || "upcoming", markedPaidAt: s.partner_marked_paid_at || null })),
    activity: [],
  };
}

// Empty-state context for a signed-in non-staff user who has no partner link
// yet. Not demo data, showing demo to a real user would be misleading.
function emptyContext(partnerName = null) {
  return {
    partner: partnerName ? { name: partnerName } : null,
    properties: [], documents: [], activity: [],
    source: "unlinked",
  };
}

export async function getPartnerContext() {
  if (!SUPABASE_ENABLED) return demoContext();
  let isStaff = false;
  try {
    const supabase = await sb();
    const { data: { user } } = await supabase.auth.getUser();
    // Signed-out (shouldn't happen behind the middleware gate): empty state, not
    // demo — a real visitor must never be shown a partner's portfolio.
    if (!user) return emptyContext();

    isStaff = (user.app_metadata?.role || user.user_metadata?.role) === "staff";

    // Two routes to a partner: being the primary auth_user_id OR being in
    // partner_members. Two-step lookup, cheaper to debug than an embedded
    // PostgREST join and avoids any schema-cache quirks on the member table.
    const partnerCols = "id, name, type, contact, email, company, company_reg, address, phone, since, relationship_manager, rm_email";
    let partnerRow = null;

    const primary = await supabase.from("partners").select(partnerCols).eq("auth_user_id", user.id).maybeSingle();
    if (primary.data) partnerRow = primary.data;

    if (!partnerRow) {
      const member = await supabase.from("partner_members").select("partner_id").eq("auth_user_id", user.id).limit(1).maybeSingle();
      if (member.data?.partner_id) {
        const linked = await supabase.from("partners").select(partnerCols).eq("id", member.data.partner_id).maybeSingle();
        partnerRow = linked.data || null;
      }
    }

    // Still nothing. Staff see the sample portfolio as a preview; a real
    // signed-in user with no partner link sees an unlinked empty state (never
    // the demo, showing another partner's data to someone would be bad).
    if (!partnerRow) return isStaff ? demoContext() : emptyContext();

    const partner = {
      id: partnerRow.id, name: partnerRow.name, type: partnerRow.type, contact: partnerRow.contact,
      email: partnerRow.email, company: partnerRow.company, companyReg: partnerRow.company_reg,
      address: partnerRow.address, phone: partnerRow.phone, since: partnerRow.since,
      relationshipManager: partnerRow.relationship_manager, rmEmail: partnerRow.rm_email,
    };

    const { data: rows } = await supabase
      .from("partner_properties")
      .select("*, partner_property_financials(equity, debt, price_paid), homes(name, town, county, property_type, beds, size_sqm, photo, tone, units(*, home_types(name, beds, property_type, size_sqm))), partner_milestones(*), partner_payments(*)")
      .eq("partner_id", partnerRow.id);

    const { data: docs } = await supabase
      .from("partner_documents")
      .select("id, title, category, doc_date, home_id, size, storage_path")
      .eq("partner_id", partnerRow.id)
      .order("doc_date", { ascending: false });

    const properties = (rows || []).map(toProperty);
    return {
      partner,
      properties,
      documents: (docs || []).map((d) => ({ id: d.id, title: d.title, category: d.category, date: d.doc_date, propertyId: d.home_id, size: d.size, storagePath: d.storage_path })),
      activity: deriveActivity(properties),
      source: "live",
    };
  } catch {
    // Never fall back to demo for a real user on an error — that would show
    // another partner's confidential data. Staff may still see the sample as a
    // preview; everyone else gets a safe empty state.
    return isStaff ? demoContext() : emptyContext();
  }
}

// Portfolio activity from live data: received payments + completed milestones.
function deriveActivity(properties) {
  const items = [];
  for (const p of properties) {
    for (const s of p.paymentSchedule || []) {
      if (s.status === "received") items.push({ id: `${p.id}-${s.id}`, date: s.date, type: "payment", text: `${p.name}, ${s.label} received (€${Math.round(s.amount).toLocaleString("en-IE")}).` });
    }
    for (const m of p.milestones || []) {
      if (m.status === "done") items.push({ id: `${p.id}-${m.id}`, date: m.date, type: "milestone", text: `${p.name}, ${m.label}.` });
    }
  }
  return items.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
}

// A short-lived signed URL for a data-room file (private bucket). Returns null
// when there's no stored file yet (sample docs) or the fetch fails.
export async function getDocumentUrl(storagePath) {
  if (!storagePath || !SUPABASE_ENABLED) return null;
  try {
    const supabase = await sb();
    const { data, error } = await supabase.storage.from("partner-docs").createSignedUrl(storagePath, 120);
    return error ? null : data.signedUrl;
  } catch { return null; }
}

export async function getPartnerProperty(id) {
  const ctx = await getPartnerContext();
  return { property: ctx.properties.find((p) => p.id === id) || null, partner: ctx.partner, documents: (ctx.documents || []).filter((d) => d.propertyId === id), source: ctx.source };
}

// Partner saves their own financing for a property (equity / debt / price paid).
// Writes the partner-owned financials table (RLS: their own rows only); all fields
// optional. partnerPropertyId is property.partnerPropertyId from getPartnerContext.
export async function savePropertyFinancials(partnerPropertyId, { equity, debt, pricePaid } = {}) {
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  if (!partnerPropertyId) return { ok: false, error: "This property isn't saved yet." };
  try {
    const supabase = await sb();
    const num = (v) => (v === "" || v == null ? null : Number(v));
    const { error } = await supabase.from("partner_property_financials").upsert(
      { partner_property_id: partnerPropertyId, equity: num(equity), debt: num(debt), price_paid: num(pricePaid) },
      { onConflict: "partner_property_id" },
    );
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}

// Partner uploads a document to their own data room (portfolio-level). RLS lets a
// partner insert against their own partner_id + upload under their own folder.
export async function uploadOwnDocument(partnerId, { file, title, category } = {}) {
  if (!file) return { ok: false, error: "Choose a file to upload." };
  if (!partnerId) return { ok: false, error: "No partner account linked." };
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  try {
    const supabase = await sb();
    const clean = (file.name || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${partnerId}/portfolio/${Date.now()}-${clean}`;
    const { error: upErr } = await supabase.storage.from("partner-docs").upload(path, file, { upsert: false });
    if (upErr) return { ok: false, error: upErr.message };
    const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const { error: insErr } = await supabase.from("partner_documents").insert({
      partner_id: partnerId, home_id: null, title: (title || file.name).trim(),
      category: category || "Other documents", storage_path: path, size, tenant_visible: false,
    });
    if (insErr) return { ok: false, error: insErr.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
}
