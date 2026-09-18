// ── VIEWING SCHEDULER FACADE ─────────────────────────────────────────────────
// Booking a viewing. Records a viewing (via the savedHomes facade) in both modes;
// on the real backend that's a row in `viewings`. Later: also create the meeting
// in the scheduler (HubSpot today) and notify the advisor — keep this the single
// integration point.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/scheduling";
import { bookViewing, getViewed } from "@/lib/savedHomes";

export async function requestViewing(homeId /*, preferredTimes */) {
  if (!SUPABASE_ENABLED) return stub.requestViewing(homeId);
  await bookViewing(homeId);
  return { ok: true, homeId, status: "requested" };
}

export async function viewingFor(homeId) {
  if (!SUPABASE_ENABLED) return stub.viewingFor(homeId);
  const map = await getViewed();
  return map[homeId]?.viewingBooked || null;
}
