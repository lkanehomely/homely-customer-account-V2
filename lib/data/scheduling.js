// ── BACKEND SEAM: VIEWING SCHEDULER ──────────────────────────────────────────
// Booking a viewing for a home. This is intentionally NOT wired to a provider
// yet — the meeting scheduler is currently HubSpot but may change as the CRM
// changes, so the integration lives behind this one function.
//
// To wire up later, implement requestViewing() to open/append to the scheduler
// (e.g. a HubSpot meetings link or API) and return the booked slot. Everything
// else in the app calls this function, so nothing else needs to change.
//
// For now it records the request locally (via savedHomes) so the flow works.

import { bookViewing, getViewed } from "./savedHomes";

export async function requestViewing(homeId /*, preferredTimes */) {
  // TODO(scheduler): connect to the meeting scheduler (HubSpot today; CRM-agnostic).
  //   - open the booking widget / create the meeting
  //   - notify the assigned advisor
  //   - return the confirmed slot
  bookViewing(homeId);
  return { ok: true, homeId, status: "requested" };
}

export function viewingFor(homeId) {
  return getViewed()[homeId]?.viewingBooked || null;
}
