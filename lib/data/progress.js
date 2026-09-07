// ── BACKEND SEAM: PROGRESS / GAMIFICATION ────────────────────────────────────
// Milestones and achievements that make the journey feel like forward motion.
// Derived here from the sample persona; later, compute from the real record
// (stage, payments, coaching, valuation, etc.).

import { TERM_MONTHS } from "./journey";
import { SUMMARY } from "./payments";

// Ordered achievements. `earned` ones are unlocked; the first un-earned is the
// "next" one we dangle. Keep labels short and celebratory.
export const ACHIEVEMENTS = [
  { id: "applied", label: "Applied", earned: true, note: "You took the first step" },
  { id: "approved", label: "Approved", earned: true, note: "Affordability checked" },
  { id: "moved-in", label: "Moved in", earned: true, note: "Keys in hand" },
  { id: "year-one", label: "First year", earned: true, note: "12 months in your home" },
  { id: "halfway", label: "Halfway home", earned: true, note: "Past 50% owned" },
  { id: "clean-record", label: "19 months, never missed", earned: true, note: "Lenders love this" },
  { id: "mortgage-ready", label: "Mortgage-ready", earned: false, note: "Your next big milestone" },
  { id: "homeowner", label: "Homeowner", earned: false, note: "The finish line" },
];

export function getProgress() {
  const earned = ACHIEVEMENTS.filter((a) => a.earned);
  const nextIdx = ACHIEVEMENTS.findIndex((a) => !a.earned);
  const paymentsMade = Math.round((SUMMARY.pctOwned / 100) * TERM_MONTHS);
  return {
    achievements: ACHIEVEMENTS,
    earnedCount: earned.length,
    total: ACHIEVEMENTS.length,
    next: nextIdx >= 0 ? ACHIEVEMENTS[nextIdx] : null,
    pctOwned: SUMMARY.pctOwned,
    paymentsToGo: TERM_MONTHS - paymentsMade,
    termMonths: TERM_MONTHS,
    // % milestones for the progress bar ticks
    milestones: [25, 50, 75, 100],
  };
}
