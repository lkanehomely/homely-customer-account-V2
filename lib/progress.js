// ── PROGRESS FACADE (customer) ───────────────────────────────────────────────
// Milestones / achievements that make the journey feel like forward motion.
// Switches between a real derivation and the prototype stub on SUPABASE_ENABLED.
// In Supabase mode the "earned" state is derived from the customer's real stage
// and paid-instalment count — never the demo persona's pre-earned list (which
// included a fabricated "19 months, never missed").
//
// NOTE: getProgress() is ASYNC here (the stub was sync). Callers await it.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { getProgress as stubProgress } from "@/lib/data/progress";
import { TERM_MONTHS } from "@/lib/data/journey";
import { atLeast } from "@/lib/data/lifecycle";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

const ACHIEVEMENTS = [
  { id: "applied", label: "Applied", note: "You took the first step" },
  { id: "approved", label: "Approved", note: "Affordability checked" },
  { id: "moved-in", label: "Moved in", note: "Keys in hand" },
  { id: "year-one", label: "First year", note: "12 months in your home" },
  { id: "halfway", label: "Halfway home", note: "Past 50% owned" },
  { id: "mortgage-ready", label: "Mortgage-ready", note: "Your next big milestone" },
  { id: "homeowner", label: "Homeowner", note: "The finish line" },
];

function build(stage, paymentsMade, term) {
  const pctOwned = term ? Math.round((paymentsMade / term) * 100) : 0;
  const earnedId = (id) => {
    switch (id) {
      case "applied": return atLeast(stage, "approved") || stage === "preparing"; // started the journey
      case "approved": return atLeast(stage, "approved");
      case "moved-in": return atLeast(stage, "moved-in");
      case "year-one": return atLeast(stage, "moved-in") && paymentsMade >= 12;
      case "halfway": return atLeast(stage, "moved-in") && pctOwned >= 50;
      case "mortgage-ready": return false; // future
      case "homeowner": return stage === "purchased";
      default: return false;
    }
  };
  const achievements = ACHIEVEMENTS.map((a) => ({ ...a, earned: earnedId(a.id) }));
  const earned = achievements.filter((a) => a.earned);
  const nextIdx = achievements.findIndex((a) => !a.earned);
  return {
    achievements,
    earnedCount: earned.length,
    total: achievements.length,
    next: nextIdx >= 0 ? achievements[nextIdx] : null,
    pctOwned,
    paymentsToGo: Math.max(0, term - paymentsMade),
    termMonths: term,
    milestones: [25, 50, 75, 100],
  };
}

export async function getProgress() {
  if (!SUPABASE_ENABLED) return stubProgress();
  try {
    const supabase = await sb();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return build("preparing", 0, TERM_MONTHS);

    const [{ data: lc }, { data: plan }, { count: paidCount }] = await Promise.all([
      supabase.from("customer_lifecycle").select("stage").eq("profile_id", user.id).maybeSingle(),
      supabase.from("plans").select("term_months").eq("profile_id", user.id).maybeSingle(),
      supabase.from("payments").select("id", { count: "exact", head: true })
        .eq("profile_id", user.id).eq("kind", "rent").eq("status", "paid"),
    ]);

    return build(lc?.stage || "preparing", paidCount || 0, plan?.term_months || TERM_MONTHS);
  } catch {
    return build("preparing", 0, TERM_MONTHS);
  }
}
