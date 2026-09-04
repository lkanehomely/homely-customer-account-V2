// ── BACKEND SEAM: APPLICATIONS / CRM ─────────────────────────────────────────
// Applying for a specific home. Not wired to a provider yet.
//
// When a customer applies, the team needs to know to review that applicant
// against that property. Wire applyForHome() to EITHER:
//   (a) create/update a record on the development's board in the CRM
//       (currently HubSpot; CRM-agnostic so it can change), tagged with the
//       homeId/development and the applicant, status "To review"; and/or
//   (b) send a notification to the review team (email / Slack / CRM task).
//
// Applying is gated on documents being complete — see documentsComplete() in
// documents.js; the UI enforces the gate before calling applyForHome().
//
// For now applications are recorded locally so the flow works end to end.

const KEY = "homely.applications";

function read() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function write(v) {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
  }
}

export function hasApplied(homeId) {
  return !!read()[homeId];
}

export function getApplications() {
  const all = read();
  return Object.keys(all).map((homeId) => ({ homeId, ...all[homeId] }));
}

export async function applyForHome(homeId, applicant = {}) {
  // TODO(crm): create/update the record on the development board for `homeId`
  //   and notify the review team. Keep this the single integration point.
  const all = read();
  all[homeId] = { at: new Date().toISOString(), status: "under-review", applicant };
  write(all);
  return { ok: true, homeId, status: "under-review" };
}

export const APPLICATION_STATUS_LABEL = {
  "under-review": "Under review",
  approved: "Approved",
  declined: "Not proceeding",
};
