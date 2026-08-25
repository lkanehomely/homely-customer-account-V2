// ── BACKEND SEAM: PAYMENTS / FINANCIALS ──────────────────────────────────────
// The money view for a moved-in customer: monthly payment, option fee built up,
// discounts built, estimated value, the activity ledger, and the payment
// schedule. Sample data mirrors the Homely Design System prototype. Later, back
// this with the real payment/ledger source.

export const SUMMARY = {
  monthlyPayment: 1450,
  nextDue: "2026-09-01",
  optionFeeToDate: 5700,
  discountsBuilt: 7970,
  discountsNote: "20% of payments + 20% of value growth",
  estimatedValue: 312000,
  valueGrowthPct: 4.1,
  pctOwned: 53,
};

// Recent activity ledger (newest first).
export const ACTIVITY = [
  { date: "2026-08-01", label: "Monthly payment received", amount: 1450, status: "Paid", tone: "ok" },
  { date: "2026-07-01", label: "Monthly payment received", amount: 1450, status: "Paid", tone: "ok" },
  { date: "2026-06-24", label: "Annual RTB rent registration", amount: null, status: "Filed", tone: "neutral" },
  { date: "2026-06-12", label: "Mortgage coaching session", amount: null, status: "Attended", tone: "neutral" },
  { date: "2026-06-01", label: "Monthly payment received", amount: 1450, status: "Paid", tone: "ok" },
  { date: "2026-05-01", label: "Monthly payment received", amount: 1450, status: "Paid", tone: "ok" },
  { date: "2026-04-01", label: "Monthly payment received", amount: 1450, status: "Paid", tone: "ok" },
];

// Upcoming schedule.
export const SCHEDULE = [
  { date: "2026-09-01", label: "Monthly payment", amount: 1450 },
  { date: "2026-10-01", label: "Monthly payment", amount: 1450 },
  { date: "2026-11-01", label: "Monthly payment", amount: 1450 },
];

// "Getting mortgage-ready" checklist.
export const MORTGAGE_READY = [
  { label: "Payment record — 19 months clean", state: "done" },
  { label: "Coaching sessions — 4 of 6 done", state: "progress" },
  { label: "Deposit from discounts — on track", state: "progress" },
  { label: "Approval in principle — not started", state: "todo" },
];

// The "next step" nudge shown on the overview.
export const NEXT_STEP = {
  label: "Book your year-two valuation",
  body: "A surveyor visit keeps your estimated value and discount figures accurate ahead of your final year.",
  cta: "Book a slot",
};

export async function getFinancials() {
  return { summary: SUMMARY, activity: ACTIVITY, schedule: SCHEDULE, mortgageReady: MORTGAGE_READY, nextStep: NEXT_STEP };
}
