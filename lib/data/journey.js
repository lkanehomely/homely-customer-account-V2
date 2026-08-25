// ── BACKEND SEAM: JOURNEY / STATUS ───────────────────────────────────────────
// The customer's position on the road from applying to owning. Today this is a
// fixed sample state; later, drive `current` and `payments` from the customer's
// real record. Stages reconcile Lucas's list with the live site's "3–5 years to
// own" model.

/**
 * Ordered stages. `key` is stable (safe to store); `label`/`blurb` are display.
 */
export const STAGES = [
  {
    key: "applied",
    label: "Applied",
    blurb: "We've got your application and we're reviewing affordability.",
  },
  {
    key: "viewing",
    label: "Viewing homes",
    blurb: "Browse available homes and book viewings for the ones you like.",
  },
  {
    key: "documents",
    label: "Documents under review",
    blurb: "Upload what we need — we check each item as it comes in.",
  },
  {
    key: "approved",
    label: "Approved",
    blurb: "You're approved. We secure the home and handle the legal side.",
  },
  {
    key: "moved-in",
    label: "Moved in",
    blurb: "You're in your home on a secure, RTB-registered tenancy.",
  },
  {
    key: "building-value",
    label: "Building value",
    blurb: "Every payment builds value towards owning. We keep you mortgage-ready.",
  },
  {
    key: "purchased",
    label: "Purchased",
    blurb: "The home is yours. Welcome home.",
  },
];

// Total payments across the rent-to-own term. Site quotes 3–5 years; default 48
// months (4 years). Used by RingHouse to fill the house as payments accrue.
export const TERM_MONTHS = 48;

export function stageIndex(key) {
  return STAGES.findIndex((s) => s.key === key);
}

// Sample current customer state. Swap for the real record later.
const SAMPLE = {
  name: "Sarah",
  current: "documents", // one of STAGES[].key
  payments: 0, // months paid once "moved-in"; 0 before then
  homeId: "riverside-manor", // the home they're progressing on (nullable)
  since: "2026-06-01",
};

export async function getJourney() {
  return SAMPLE;
}
