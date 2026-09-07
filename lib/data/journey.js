// ── BACKEND SEAM: JOURNEY / HOME + PLAN ──────────────────────────────────────
// The customer's assigned home + rent-to-own plan (relevant once approved/moved
// in). The customer's STAGE is the single source of truth in lib/data/lifecycle.js
// (admin-owned); `getJourney().current` reflects it. Swap for the real record
// later — the assigned home + plan come from the admin's property assignment.

import { getStage } from "./lifecycle";

// Rent-to-own term in months (3-year term). One source of truth for the term.
export const TERM_MONTHS = 36;

// The customer's assigned home (set by the admin at "approved"; distinct from
// the available-listings in homes.js).
export const MY_HOME = {
  address: "12 Ballivor Green, Co. Meath",
  type: "3 bed own-door apartment",
  ber: "A2",
  tenancy: "Tenancy registered with the RTB",
  tone: "#9FE1CB",
};

// Sample plan for the signed-in customer. `current` comes from the lifecycle.
const SAMPLE = {
  name: "Jane",
  fullName: "Jane Nolan",
  payments: 19, // payments made (once moved in)
  yearOfTerm: 2, // "year 2 of 3"
  optionToBuy: "Feb 2028",
  home: MY_HOME,
  since: "2024-09-01",
};

export async function getJourney() {
  return { ...SAMPLE, current: getStage() };
}
