// ── BACKEND SEAM: PAYMENTS / FINANCIALS ──────────────────────────────────────
// The money view for a moved-in customer: monthly payment, option fee built up,
// discounts built, estimated value, the activity ledger, and the payment
// schedule. Sample data mirrors the Homely Design System prototype. Later, back
// this with the real payment/ledger source.

import { optionFromRent, APPRECIATION_SHARE } from "./affordability";
import { TERM_MONTHS } from "./journey"; // single source of truth for the term

// Jane's plan — one coherent set of numbers the whole screen derives from.
const RENT = 1450; // monthly rent
const OPTION = optionFromRent(RENT); // option payment = rent / 80 × 20
const ALL_IN = RENT + OPTION; // full monthly cost
const PAYMENTS_MADE = 19;
const VALUE_AT_START = 300000; // value when Jane moved in
const CURRENT_VALUE = 312000; // current estimated value

const OPTION_TO_DATE = OPTION * PAYMENTS_MADE;
const APPRECIATION = CURRENT_VALUE - VALUE_AT_START;
const APPRECIATION_SHARE_VAL = APPRECIATION * APPRECIATION_SHARE; // 20% of growth
const DISCOUNTS_BUILT = OPTION_TO_DATE + APPRECIATION_SHARE_VAL;
const PAID_TO_DATE = ALL_IN * PAYMENTS_MADE;

export const SUMMARY = {
  monthlyPayment: ALL_IN, // full monthly cost (rent + option)
  rent: RENT,
  option: OPTION,
  paidToDate: PAID_TO_DATE,
  paymentsMade: PAYMENTS_MADE,
  termMonths: TERM_MONTHS,
  nextDue: "2026-09-01",
  optionToDate: OPTION_TO_DATE,
  discountsBuilt: DISCOUNTS_BUILT,
  discountsNote: "Option payments + 20% of value growth",
  estimatedValue: CURRENT_VALUE,
  valueAtStart: VALUE_AT_START,
  valueGrowthPct: Math.round((APPRECIATION / VALUE_AT_START) * 1000) / 10,
  pctOwned: Math.round((PAYMENTS_MADE / TERM_MONTHS) * 100),
};

// Recent activity ledger (newest first). Monthly payments are the full all-in cost.
export const ACTIVITY = [
  { date: "2026-08-01", label: "Monthly payment received", amount: ALL_IN, status: "Paid", tone: "ok" },
  { date: "2026-07-01", label: "Monthly payment received", amount: ALL_IN, status: "Paid", tone: "ok" },
  { date: "2026-06-24", label: "Annual RTB rent registration", amount: null, status: "Filed", tone: "neutral" },
  { date: "2026-06-12", label: "Mortgage coaching session", amount: null, status: "Attended", tone: "neutral" },
  { date: "2026-06-01", label: "Monthly payment received", amount: ALL_IN, status: "Paid", tone: "ok" },
  { date: "2026-05-01", label: "Monthly payment received", amount: ALL_IN, status: "Paid", tone: "ok" },
  { date: "2026-04-01", label: "Monthly payment received", amount: ALL_IN, status: "Paid", tone: "ok" },
];

// Upcoming schedule.
export const SCHEDULE = [
  { date: "2026-09-01", label: "Monthly payment", amount: ALL_IN },
  { date: "2026-10-01", label: "Monthly payment", amount: ALL_IN },
  { date: "2026-11-01", label: "Monthly payment", amount: ALL_IN },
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
