// ── SAVED / VIEWED / WAITLIST FACADE ─────────────────────────────────────────
// Per-customer home interaction state. Switches between Supabase
// (saved_homes / viewed_homes / viewings / waitlist) and the localStorage stub
// on SUPABASE_ENABLED. Async in both modes. seedIfEmpty is stub-only.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/savedHomes";

export const seedIfEmpty = stub.seedIfEmpty;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}
async function uid(s) {
  const { data } = await s.auth.getUser();
  return data.user?.id || null;
}

// ─ Saved (hearted) ─
export async function getSavedIds() {
  if (!SUPABASE_ENABLED) return stub.getSavedIds();
  const s = await sb(); const id = await uid(s); if (!id) return [];
  const { data } = await s.from("saved_homes").select("home_id").eq("profile_id", id);
  return (data || []).map((r) => r.home_id);
}
export async function isSaved(homeId) {
  if (!SUPABASE_ENABLED) return stub.isSaved(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return false;
  const { data } = await s.from("saved_homes").select("home_id").eq("profile_id", id).eq("home_id", homeId).maybeSingle();
  return !!data;
}
export async function toggleSaved(homeId) {
  if (!SUPABASE_ENABLED) return stub.toggleSaved(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return false;
  if (await isSaved(homeId)) {
    await s.from("saved_homes").delete().eq("profile_id", id).eq("home_id", homeId);
    return false;
  }
  await s.from("saved_homes").insert({ profile_id: id, home_id: homeId });
  return true;
}

// ─ Viewed + booked viewings ─ shape: { [id]: { lastViewed, viewingBooked } }
export async function getViewed() {
  if (!SUPABASE_ENABLED) return stub.getViewed();
  const s = await sb(); const id = await uid(s); if (!id) return {};
  const [{ data: viewed }, { data: viewings }] = await Promise.all([
    s.from("viewed_homes").select("home_id, last_viewed").eq("profile_id", id),
    s.from("viewings").select("home_id, requested_for, created_at").eq("profile_id", id),
  ]);
  const map = {};
  (viewed || []).forEach((r) => { map[r.home_id] = { lastViewed: r.last_viewed, viewingBooked: null }; });
  (viewings || []).forEach((r) => { map[r.home_id] = { ...(map[r.home_id] || {}), viewingBooked: r.requested_for || r.created_at }; });
  return map;
}
export async function markViewed(homeId) {
  if (!SUPABASE_ENABLED) return stub.markViewed(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return;
  await s.from("viewed_homes").upsert({ profile_id: id, home_id: homeId, last_viewed: new Date().toISOString() }, { onConflict: "profile_id,home_id" });
}
export async function bookViewing(homeId) {
  if (!SUPABASE_ENABLED) return stub.bookViewing(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return;
  await s.from("viewings").insert({ profile_id: id, home_id: homeId, requested_for: new Date().toISOString(), status: "requested" });
}

// ─ Waitlist (per coming-soon home) ─
export async function isWaitlisted(homeId) {
  if (!SUPABASE_ENABLED) return stub.isWaitlisted(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return false;
  const { data } = await s.from("waitlist").select("home_id").eq("profile_id", id).eq("home_id", homeId).maybeSingle();
  return !!data;
}
export async function joinWaitlist(homeId) {
  if (!SUPABASE_ENABLED) return stub.joinWaitlist(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return false;
  await s.from("waitlist").upsert({ profile_id: id, home_id: homeId }, { onConflict: "profile_id,home_id" });
  return true;
}
