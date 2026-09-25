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
import { getProfile } from "./profile";
import { getThread, appendAdvisorReply } from "./messages";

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

// One demo customer for the live product — the wired "live" persona whose stage,
// documents and profile come from the shared stores (see merge()).
const BASE = [
  {
    id: "jane", name: "Jane Nolan", email: "jane@example.com", phone: "+353 87 123 4567",
    stage: "moved-in", assignedProperty: "12 Ballivor Green, Co. Meath", moveInDate: "2024-09-01",
    plan: { rent: 1450, termMonths: 36, estValue: 312000 }, income: 75000, homePreference: "available",
    docs: { done: 14, total: 14 }, appliedProperty: null, lastActive: "2026-09-06", live: true,
  },
];

function merge(base) {
  const ov = readOv()[base.id] || {};
  const c = { ...base, ...ov, plan: { ...(base.plan || {}), ...(ov.plan || {}) } };
  if (base.live) {
    c.stage = getStage(); // Jane's stage is the shared lifecycle store
    if (typeof window !== "undefined") {
      c.docs = documentsProgress();
      const p = getProfile();
      c.homePreference = p.homePreference || c.homePreference;
    }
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
  preparing: "gold",
  approved: "coral",
  "moved-in": "ok",
  purchased: "navy",
};

// ── Messages (staff can read + reply) ────────────────────────────────────────
// The live customer uses the real messages store (so replies show in their
// account); others use a seeded/overridable thread.
const SEED_ADMIN_THREAD = {};

export function getCustomerMessages(id) {
  const base = BASE.find((c) => c.id === id);
  if (base?.live) return getThread();
  const ov = readOv()[id] || {};
  return ov.messages || SEED_ADMIN_THREAD[id] || [];
}
export function sendAdminMessage(id, text) {
  const base = BASE.find((c) => c.id === id);
  if (base?.live) { appendAdvisorReply(text); return getThread(); }
  const ov = readOv();
  const cur = ov[id]?.messages || SEED_ADMIN_THREAD[id] || [];
  const next = [...cur, { from: "advisor", at: new Date().toISOString(), text }];
  ov[id] = { ...(ov[id] || {}), messages: next };
  writeOv(ov);
  return next;
}
