// ── LIFECYCLE: the customer's journey stage (admin-owned) ────────────────────
// The single source of truth for where a customer is on their journey. In
// production the admin/back-office sets `stage` (it needs human/legal
// confirmation for the real-world milestones); the account only READS it. One
// `capabilities(stage)` function then decides what every screen shows or locks,
// so the journey is consistent and accurate for every customer.
//
// Prototype: `stage` is stored in localStorage and driven by the demo stage
// switcher in the account shell. Replace getStage/setStage with the real record
// (set by the admin) on wire-up.

export const STAGES = [
  { id: "onboarding", label: "Getting started", short: "Start",
    blurb: "Welcome — set up your account and upload your documents so we can get you ready." },
  { id: "preparing", label: "Getting ready", short: "Prepare",
    blurb: "Upload your documents, explore homes and book viewings. Apply once your documents are in." },
  { id: "approved", label: "Approved & matched", short: "Approved",
    blurb: "You're approved and your home is being secured. We handle the legal side." },
  { id: "moved-in", label: "Moved in", short: "Moved in",
    blurb: "You're in your home on a secure tenancy — every payment builds towards owning it." },
  { id: "purchased", label: "Home owned", short: "Owned",
    blurb: "The home is yours. Welcome home." },
];

export function stageIndex(id) {
  return STAGES.findIndex((s) => s.id === id);
}
export function stageMeta(id) {
  return STAGES.find((s) => s.id === id) || STAGES[0];
}
export function atLeast(id, target) {
  return stageIndex(id) >= stageIndex(target);
}

// What a customer at `stageId` can see/do. The one place that gates the account.
export function capabilities(stageId) {
  const i = stageIndex(stageId);
  const movedIn = i >= stageIndex("moved-in");
  const approved = i >= stageIndex("approved");
  return {
    stage: stageId,
    onboarding: stageId === "onboarding", // show the welcome/onboarding checklist
    preMoveIn: !movedIn,
    documentsActive: i <= stageIndex("approved"), // still uploading/being reviewed
    canApply: stageId === "preparing", // apply for a home (also gated on docs complete)
    hasAssignedProperty: approved, // admin assigns the home at "approved"
    payments: movedIn, // payments history unlocks at move-in
    fullJourney: movedIn, // the ownership tracker (RingHouse) unlocks at move-in
    journeyMode: movedIn ? "ownership" : "application",
    owned: stageId === "purchased",
  };
}

// ── Admin: preconditions for entering a stage (the admin UI enforces these) ──
// Keeps the journey accurate: you can't mark a customer moved-in without an
// assigned property and a move-in date, etc.
export const STAGE_REQUIREMENTS = {
  approved: ["docsComplete", "assignedProperty"],
  "moved-in": ["assignedProperty", "moveInDate"],
  purchased: ["assignedProperty", "movedInBefore"],
};
export const REQUIREMENT_LABEL = {
  docsComplete: "all required documents accepted",
  assignedProperty: "a property assigned",
  moveInDate: "a move-in date set",
  movedInBefore: "the customer has moved in",
};
export function checkRequirements(stageId, ctx = {}) {
  const missing = (STAGE_REQUIREMENTS[stageId] || []).filter((k) => !ctx[k]);
  return { ok: missing.length === 0, missing };
}

// ── Demo stage store (admin owns this in production) ─────────────────────────
const KEY = "homely.stage";
const DEFAULT_STAGE = "moved-in"; // demo default keeps the rich dashboard on load

export function getStage() {
  if (typeof window === "undefined") return DEFAULT_STAGE;
  try {
    return window.localStorage.getItem(KEY) || DEFAULT_STAGE;
  } catch {
    return DEFAULT_STAGE;
  }
}
export function setStage(id) {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, id); } catch {}
  }
}
