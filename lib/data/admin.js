// ── BACKEND SEAM: ADMIN / BACK-OFFICE ────────────────────────────────────────
// The staff view of customers. In production this reads/writes the same records
// the customer account reads (stage, assigned property, plan, document review),
// gated to staff roles. For the prototype it's sample data in localStorage.
//
// One customer, "jane", is wired to the LIVE demo account: her stage is the
// shared lifecycle store, so changing it here changes what the customer account
// shows. The others are self-contained demo rows.

import { getStage, setStage } from "./lifecycle";
import { documentsProgress } from "./documents";

const OV_KEY = "homely.adminOverrides";

function readOv() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem(OV_KEY) || "{}"); } catch { return {}; }
}
function writeOv(v) {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(OV_KEY, JSON.stringify(v)); } catch {}
  }
}

// Base sample customers across the lifecycle.
const BASE = [
  {
    id: "jane", name: "Jane Nolan", email: "jane@example.com", phone: "+353 87 123 4567",
    stage: "moved-in", assignedProperty: "12 Ballivor Green, Co. Meath", moveInDate: "2024-09-01",
    plan: { rent: 1450, termMonths: 36, estValue: 312000 }, income: 75000,
    docs: { done: 14, total: 14 }, appliedProperty: null, lastActive: "2026-09-06", live: true,
  },
  {
    id: "david-ryan", name: "David Ryan", email: "david.ryan@example.com", phone: "+353 86 200 1188",
    stage: "onboarding", assignedProperty: null, moveInDate: null,
    plan: null, income: 52000, docs: { done: 2, total: 13 }, appliedProperty: null, lastActive: "2026-09-07",
  },
  {
    id: "aoife-mark", name: "Aoife & Mark Doyle", email: "aoife.doyle@example.com", phone: "+353 85 771 4420",
    stage: "preparing", assignedProperty: null, moveInDate: null,
    plan: null, income: 96000, docs: { done: 9, total: 13 }, appliedProperty: "Riverside Manor", lastActive: "2026-09-05",
  },
  {
    id: "niamh-byrne", name: "Niamh Byrne", email: "niamh.byrne@example.com", phone: "+353 87 559 3021",
    stage: "approved", assignedProperty: "Clós na Croise, Ballivor", moveInDate: null,
    plan: { rent: 1850, termMonths: 36, estValue: 295000 }, income: 68000, docs: { done: 13, total: 13 },
    appliedProperty: "Clós na Croise, Ballivor", lastActive: "2026-09-04",
  },
  {
    id: "sarah-tom", name: "Sarah & Tom Kelly", email: "sarah.kelly@example.com", phone: "+353 83 640 7712",
    stage: "moved-in", assignedProperty: "The Bailey, Naas", moveInDate: "2025-11-01",
    plan: { rent: 2600, termMonths: 36, estValue: 525000 }, income: 112000, docs: { done: 14, total: 14 },
    appliedProperty: "The Bailey, Naas", lastActive: "2026-09-02",
  },
  {
    id: "liam-walsh", name: "Liam Walsh", email: "liam.walsh@example.com", phone: "+353 89 210 5567",
    stage: "purchased", assignedProperty: "Hazel Mews, Castletroy", moveInDate: "2022-06-01",
    plan: { rent: 2650, termMonths: 36, estValue: 460000 }, income: 88000, docs: { done: 14, total: 14 },
    appliedProperty: "Hazel Mews, Castletroy", lastActive: "2026-08-20",
  },
];

function merge(base) {
  const ov = readOv()[base.id] || {};
  const c = { ...base, ...ov, plan: { ...(base.plan || {}), ...(ov.plan || {}) } };
  if (base.live) {
    c.stage = getStage(); // Jane's stage is the shared lifecycle store
    if (typeof window !== "undefined") c.docs = documentsProgress();
  }
  c.movedInBefore = ["moved-in", "purchased"].includes(c.stage);
  return c;
}

export function getCustomers() {
  return BASE.map(merge);
}
export function getCustomer(id) {
  const base = BASE.find((c) => c.id === id);
  return base ? merge(base) : null;
}

// Context used to check stage preconditions.
export function customerCtx(c) {
  return {
    docsComplete: c.docs.done >= c.docs.total,
    assignedProperty: !!c.assignedProperty,
    moveInDate: !!c.moveInDate,
    movedInBefore: c.movedInBefore,
  };
}

// ── Mutations (staff actions) ────────────────────────────────────────────────
export function setCustomerStage(id, stage) {
  const base = BASE.find((c) => c.id === id);
  if (base?.live) { setStage(stage); return; } // drives the live account
  patch(id, { stage });
}
export function patch(id, fields) {
  const ov = readOv();
  ov[id] = { ...(ov[id] || {}), ...fields, plan: fields.plan ? { ...(ov[id]?.plan || {}), ...fields.plan } : ov[id]?.plan };
  writeOv(ov);
}

export const STAGE_TONE = {
  onboarding: "neutral",
  preparing: "gold",
  approved: "coral",
  "moved-in": "ok",
  purchased: "navy",
};
