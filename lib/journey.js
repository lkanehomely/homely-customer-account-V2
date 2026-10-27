// ── JOURNEY FACADE (customer) ────────────────────────────────────────────────
// The customer's assigned home + rent-to-own plan. Switches between the real
// Supabase record and the localStorage prototype stub on SUPABASE_ENABLED, so
// screens never branch on the backend. In Supabase mode it NEVER falls back to
// the demo persona ("Jane Nolan" / "12 Ballivor Green"): a real user with a
// sparse record gets neutral placeholders, never another person's data.
//
// Real sources: customer_lifecycle (stage, assigned home, move-in), the assigned
// `homes` row, and the admin-owned `plans` row. Payments made = count of paid
// rent instalments.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { getJourney as stubJourney, TERM_MONTHS } from "@/lib/data/journey";

export { TERM_MONTHS };

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

const FALLBACK_TONE = "#9FE1CB";

function fmtMonth(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d) ? "—" : d.toLocaleDateString("en-IE", { month: "short", year: "numeric" });
}

// Always returns a complete home object so the screens (which read home.address
// etc. without guards) never crash, whatever the record holds.
function buildHome(lc) {
  const h = lc?.homes;
  if (h) {
    const base = h.name ? `${h.name}${h.town ? `, ${h.town}` : ""}` : (h.town || "Your home");
    // When assigned to a specific unit in a development, the label (e.g. "Unit 3")
    // is stored alongside the home — show it so the occupier sees their own unit.
    const unit = lc?.assigned_property_label;
    const address = unit ? `${unit}, ${base}` : base;
    const type = [h.beds ? `${h.beds} bed` : null, h.property_type].filter(Boolean).join(" ") || "Your home";
    return { address, type, ber: h.ber || "—", tenancy: "Tenancy registered with the RTB", tone: h.tone || FALLBACK_TONE };
  }
  if (lc?.assigned_property_label) {
    return { address: lc.assigned_property_label, type: "Your chosen home", ber: "—", tenancy: "Tenancy registered with the RTB", tone: FALLBACK_TONE };
  }
  return { address: "Your home", type: "To be confirmed", ber: "—", tenancy: "", tone: FALLBACK_TONE };
}

function emptyJourney(stage = "preparing") {
  return {
    name: "", fullName: "", payments: 0, yearOfTerm: 1, optionToBuy: "—",
    home: buildHome(null), since: null, current: stage,
  };
}

export async function getJourney() {
  if (!SUPABASE_ENABLED) return stubJourney();
  try {
    const supabase = await sb();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return emptyJourney();

    const [{ data: prof }, { data: lc }, { data: plan }, { count: paidCount }] = await Promise.all([
      supabase.from("profiles").select("first_name, last_name").eq("id", user.id).maybeSingle(),
      supabase
        .from("customer_lifecycle")
        .select("stage, move_in_date, assigned_property_label, assigned_home_id, homes(name, town, county, property_type, beds, ber, tone)")
        .eq("profile_id", user.id).maybeSingle(),
      supabase.from("plans").select("term_months, start_date, option_to_buy").eq("profile_id", user.id).maybeSingle(),
      supabase.from("payments").select("id", { count: "exact", head: true })
        .eq("profile_id", user.id).eq("kind", "rent").eq("status", "paid"),
    ]);

    const stage = lc?.stage || "preparing";
    const term = plan?.term_months || TERM_MONTHS;
    const paymentsMade = paidCount || 0;
    const first = prof?.first_name || "";
    const last = prof?.last_name || "";
    return {
      name: first,
      fullName: `${first} ${last}`.trim(),
      payments: paymentsMade,
      yearOfTerm: Math.min(Math.max(1, Math.ceil((paymentsMade || 1) / 12)), Math.max(1, Math.ceil(term / 12))),
      optionToBuy: fmtMonth(plan?.option_to_buy),
      home: buildHome(lc),
      since: plan?.start_date || lc?.move_in_date || null,
      current: stage,
    };
  } catch {
    // Never leak the demo persona to a real user on an error.
    return emptyJourney();
  }
}
