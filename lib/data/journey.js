// ── BACKEND SEAM: JOURNEY / STATUS ───────────────────────────────────────────
// The customer's position from applying to owning + a summary of the home they
// live in. Sample persona matches the Homely Design System prototype (Jane Nolan,
// 12 Ballivor Green, year 2 of 3, 53% owned). Swap for the real record later.

export const STAGES = [
  { key: "applied", label: "Applied", blurb: "We've got your application and we're reviewing affordability." },
  { key: "viewing", label: "Viewing homes", blurb: "Browse available homes and book viewings for the ones you like." },
  { key: "documents", label: "Documents under review", blurb: "Upload what we need — we check each item as it comes in." },
  { key: "approved", label: "Approved", blurb: "You're approved. We secure the home and handle the legal side." },
  { key: "moved-in", label: "Moved in", blurb: "You're in your home on a secure, RTB-registered tenancy." },
  { key: "building-value", label: "Building value", blurb: "Every payment builds value towards owning. We keep you mortgage-ready." },
  { key: "purchased", label: "Purchased", blurb: "The home is yours. Welcome home." },
];

// Rent-to-own term in months. Prototype shows "payment 19 of 36" → 3-year term.
export const TERM_MONTHS = 36;

export function stageIndex(key) {
  return STAGES.findIndex((s) => s.key === key);
}

// The customer's own home (distinct from the available-listings in homes.js).
export const MY_HOME = {
  address: "12 Ballivor Green, Co. Meath",
  type: "3 bed own-door apartment",
  ber: "A2",
  tenancy: "Tenancy registered with the RTB",
  tone: "#9FE1CB",
};

// Sample current customer state.
const SAMPLE = {
  name: "Jane",
  fullName: "Jane Nolan",
  current: "building-value",
  payments: 19, // payments made
  yearOfTerm: 2, // "year 2 of 3"
  optionToBuy: "Feb 2028",
  home: MY_HOME,
  since: "2024-09-01",
};

export async function getJourney() {
  return SAMPLE;
}
