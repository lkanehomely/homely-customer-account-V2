// ── PARTNER FACADE (read, partner-facing) ────────────────────────────────────
// The single place the partner portal asks "what's in my portfolio?". Mirrors
// the customer-side facade pattern (lib/homes.js, lib/admin.js): reads the real
// Supabase backend when SUPABASE_ENABLED and the partner tables exist (migration
// 0009), otherwise — or if the read fails / returns nothing — falls back to the
// rich sample portfolio in lib/data/partners.js so the portal is always
// demoable and never shows an empty shell to a partner mid-onboarding.
//
// RLS restricts every partner to their OWN rows (partner.auth_user_id = auth.uid()),
// so no partner filter is needed in the queries below.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as demo from "@/lib/data/partners";

export { PARTNER_TYPE_LABEL, STATUS_META, APPLICANT_STAGE_LABEL, portfolioKpis, allPayments, upcomingMilestones, milestoneProgress } from "@/lib/data/partners";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// Build the full demo context (also used as the fallback).
function demoContext() {
  return {
    partner: demo.DEMO_PARTNER,
    properties: demo.PROPERTIES,
    documents: demo.DOCUMENTS,
    activity: demo.ACTIVITY,
    source: "sample",
  };
}

// Map a joined DB row set into the app property shape used by the pages.
function toProperty(pp) {
  const h = pp.homes || {};
  const num = (v) => (v == null ? 0 : Number(v));
  return {
    id: pp.home_id,
    name: h.name || pp.home_id,
    town: h.town || "",
    county: h.county || "",
    type: h.property_type || "",
    beds: h.beds || "",
    units: pp.units || h.remaining || 0,
    unitsSold: pp.units_sold || 0,
    status: pp.build_status || "in-construction",
    tone: h.tone || "#1FB877",
    capital: {
      committed: num(pp.committed),
      deployed: num(pp.deployed),
      ownershipPct: num(pp.ownership_pct),
      projectedYieldPct: num(pp.projected_yield_pct),
      termMonths: pp.term_months || 36,
    },
    valuation: { entry: num(pp.entry_value), current: num(pp.current_value), gdv: num(pp.gdv) },
    // Applicant is the staff-written snapshot on the row (never the profiles table).
    applicant: pp.applicant_name
      ? { name: pp.applicant_name, stage: pp.applicant_stage || "preparing", progressPct: pp.applicant_progress ?? 0, moveInDate: pp.applicant_move_in || null }
      : null,
    lastUpdate: pp.updated_at || null,
    milestones: (pp.partner_milestones || [])
      .slice().sort((a, b) => (a.due_date < b.due_date ? -1 : 1))
      .map((m) => ({ id: m.id, label: m.label, date: m.due_date, status: m.status })),
    payments: (pp.partner_payments || [])
      .slice().sort((a, b) => (a.due_date < b.due_date ? -1 : 1))
      .map((p) => ({ id: p.id, date: p.due_date, label: p.label, kind: p.kind, amount: Number(p.amount), status: p.status })),
  };
}

export async function getPartnerContext() {
  if (!SUPABASE_ENABLED) return demoContext();
  try {
    const supabase = await sb();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return demoContext();

    const { data: partnerRow, error: pErr } = await supabase
      .from("partners")
      .select("id, name, type, contact, email, since, relationship_manager, rm_email")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    // No partner record for this user — i.e. STAFF previewing the portal (or the
    // partners table isn't there yet). Show the sample portfolio, flagged as
    // such. A real partner (has a partners row) never hits this branch, so they
    // never see another partner's numbers.
    if (pErr || !partnerRow) return demoContext();

    const partner = {
      id: partnerRow.id,
      name: partnerRow.name,
      type: partnerRow.type,
      contact: partnerRow.contact,
      email: partnerRow.email,
      since: partnerRow.since,
      relationshipManager: partnerRow.relationship_manager,
      rmEmail: partnerRow.rm_email,
    };

    const { data: rows } = await supabase
      .from("partner_properties")
      .select("*, homes(name, town, county, property_type, beds, remaining, tone), partner_milestones(*), partner_payments(*)")
      .eq("partner_id", partnerRow.id);

    const { data: docs } = await supabase
      .from("partner_documents")
      .select("id, title, category, doc_date, home_id, size")
      .eq("partner_id", partnerRow.id)
      .order("doc_date", { ascending: false });

    // A real, provisioned partner: show ONLY their own data. With no developments
    // assigned yet, that's a genuinely empty portfolio (the pages render a clean
    // empty state) — never another partner's sample data.
    const properties = (rows || []).map(toProperty);
    return {
      partner,
      properties,
      documents: (docs || []).map((d) => ({ id: d.id, title: d.title, category: d.category, date: d.doc_date, propertyId: d.home_id, size: d.size })),
      activity: deriveActivity(properties),
      source: "live",
    };
  } catch {
    return demoContext();
  }
}

// Build a portfolio activity feed from the live data (paid distributions,
// in-progress milestones) so the overview reads the same as the sample.
function deriveActivity(properties) {
  const items = [];
  for (const p of properties) {
    for (const pay of p.payments || []) {
      if (pay.kind === "distribution" && pay.status === "paid") {
        items.push({ id: `${p.id}-${pay.id}`, date: pay.date, type: "distribution", text: `${pay.label} of €${Math.round(pay.amount).toLocaleString("en-IE")} issued for ${p.name}.` });
      }
    }
    for (const m of p.milestones || []) {
      if (m.status === "in-progress") {
        items.push({ id: `${p.id}-${m.id}`, date: m.date, type: "milestone", text: `${p.name} reached ${m.label.toLowerCase()}.` });
      }
    }
  }
  return items.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
}

export async function getPartnerProperty(id) {
  const ctx = await getPartnerContext();
  return { property: ctx.properties.find((p) => p.id === id) || null, partner: ctx.partner, source: ctx.source };
}
