// ── PAYMENTS FACADE (customer) ───────────────────────────────────────────────
// The money view for a moved-in customer: monthly payment, option fund built up,
// discounts, estimated value, the activity ledger and upcoming schedule.
// Switches between the real Supabase record and the prototype stub on
// SUPABASE_ENABLED. In Supabase mode it NEVER returns the demo persona's figures
// ("Jane", €1,450, 19 payments): a real user's numbers come from their own
// `plans` row and `payments` rows; a sparse record yields a safe zeroed state.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { getFinancials as stubFinancials } from "@/lib/data/payments";
import { TERM_MONTHS } from "@/lib/data/journey";
import { optionFromRent, APPRECIATION_SHARE } from "@/lib/data/affordability";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// A neutral, non-persona "getting mortgage-ready" checklist derived from the
// real payment count. No fabricated "19 months, never missed".
function deriveMortgageReady(paymentsMade) {
  return [
    {
      label: paymentsMade > 0 ? `Payment record · ${paymentsMade} month${paymentsMade === 1 ? "" : "s"} clean` : "Build a clean payment record",
      state: paymentsMade >= 12 ? "done" : paymentsMade > 0 ? "progress" : "todo",
    },
    { label: "Mortgage coaching sessions", state: "todo" },
    { label: "Deposit from discounts building", state: paymentsMade > 0 ? "progress" : "todo" },
    { label: "Approval in principle", state: "todo" },
  ];
}

const NEXT_STEP = {
  label: "Keep your payments on track",
  body: "Every monthly payment builds your option fund and moves you one step closer to owning your home.",
  cta: "View payments",
};

function emptyFinancials() {
  return {
    summary: {
      monthlyPayment: 0, rent: 0, option: 0, paidToDate: 0, paymentsMade: 0,
      termMonths: TERM_MONTHS, nextDue: null, optionToDate: 0, discountsBuilt: 0,
      discountsNote: "Option payments + 20% of value growth",
      estimatedValue: 0, valueAtStart: 0, valueGrowthPct: 0, pctOwned: 0,
    },
    activity: [], schedule: [], mortgageReady: deriveMortgageReady(0), nextStep: NEXT_STEP,
  };
}

export async function getFinancials() {
  if (!SUPABASE_ENABLED) return stubFinancials();
  try {
    const supabase = await sb();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return emptyFinancials();

    const [{ data: plan }, { data: rows }] = await Promise.all([
      supabase.from("plans").select("rent, option_amount, term_months, est_value, start_date").eq("profile_id", user.id).maybeSingle(),
      supabase.from("payments").select("due_date, amount, kind, status, paid_at").eq("profile_id", user.id).order("due_date", { ascending: true }),
    ]);

    const payments = rows || [];
    const num = (v) => (v == null ? 0 : Number(v));
    const rent = num(plan?.rent);
    const option = plan?.option_amount != null ? Number(plan.option_amount) : (rent ? optionFromRent(rent) : 0);
    const monthlyPayment = rent + option;
    const term = plan?.term_months || TERM_MONTHS;

    const paid = payments.filter((p) => p.status === "paid");
    const scheduled = payments.filter((p) => p.status !== "paid");
    const paymentsMade = paid.filter((p) => p.kind === "rent").length;
    const paidToDate = paid.reduce((a, p) => a + num(p.amount), 0);
    const optionPaid = paid.filter((p) => p.kind === "option").reduce((a, p) => a + num(p.amount), 0);
    const optionToDate = optionPaid || option * paymentsMade;

    // No "value at move-in" column exists yet, so growth reads 0 until that
    // history is tracked — better a true 0% than a fabricated uplift.
    const estimatedValue = num(plan?.est_value);
    const valueAtStart = estimatedValue;
    const valueGrowth = estimatedValue - valueAtStart;
    const discountsBuilt = optionToDate + Math.max(0, valueGrowth) * APPRECIATION_SHARE;

    const activity = paid
      .slice()
      .sort((a, b) => ((a.paid_at || a.due_date) < (b.paid_at || b.due_date) ? 1 : -1))
      .map((p) => ({
        date: p.paid_at || p.due_date,
        label: p.kind === "option" ? "Option payment received" : "Monthly payment received",
        amount: num(p.amount), status: "Paid", tone: "ok",
      }));
    const schedule = scheduled.slice(0, 6).map((p) => ({ date: p.due_date, label: "Monthly payment", amount: num(p.amount) }));

    return {
      summary: {
        monthlyPayment, rent, option, paidToDate, paymentsMade, termMonths: term,
        nextDue: scheduled[0]?.due_date || null,
        optionToDate, discountsBuilt, discountsNote: "Option payments + 20% of value growth",
        estimatedValue, valueAtStart,
        valueGrowthPct: valueAtStart ? Math.round((valueGrowth / valueAtStart) * 1000) / 10 : 0,
        pctOwned: term ? Math.round((paymentsMade / term) * 100) : 0,
      },
      activity, schedule,
      mortgageReady: deriveMortgageReady(paymentsMade),
      nextStep: NEXT_STEP,
    };
  } catch {
    return emptyFinancials();
  }
}
