// ── PROFILE FACADE (client) ──────────────────────────────────────────────────
// The shared customer record. Switches between the Supabase `profiles` table and
// the localStorage prototype stub on SUPABASE_ENABLED. Async in both modes so
// callers don't branch on the backend. fullName/initials/HOME_PREFERENCES are
// pure and re-exported from the stub unchanged.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/profile";

export const HOME_PREFERENCES = stub.HOME_PREFERENCES;
export const fullName = stub.fullName;
export const initials = stub.initials;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

const DEFAULT_COMMS = { paymentReminders: true, journeyUpdates: true, newHomes: true, newsletter: false };
const DEFAULT_CHANNELS = { email: true, sms: true };

// DB row (snake_case) → app shape (camelCase). Name/email fall back to the auth
// user's signup metadata while the profile row is still sparse (the signup
// trigger seeds only id + email).
function fromRow(row, user) {
  const md = user?.user_metadata || {};
  row = row || {};
  return {
    firstName: row.first_name || md.first_name || md.firstName || "",
    lastName: row.last_name || md.last_name || md.lastName || "",
    email: row.email || user?.email || "",
    phone: row.phone || "",
    dob: row.dob || "",
    addressLine1: row.address_line1 || "",
    addressCity: row.address_city || "",
    addressCounty: row.address_county || "",
    eircode: row.eircode || "",
    coApplicant: row.co_applicant || { name: "", email: "" },
    homePreference: row.home_preference || null,
    comms: { ...DEFAULT_COMMS, ...(row.comms || {}) },
    channels: { ...DEFAULT_CHANNELS, ...(row.channels || {}) },
    memberSince: row.member_since || "",
  };
}

// app shape (camelCase) → DB columns (snake_case). Only the provided keys.
function toRow(patch) {
  const map = {
    firstName: "first_name", lastName: "last_name", email: "email", phone: "phone",
    dob: "dob", addressLine1: "address_line1", addressCity: "address_city",
    addressCounty: "address_county", eircode: "eircode", coApplicant: "co_applicant",
    homePreference: "home_preference", comms: "comms", channels: "channels",
  };
  const row = {};
  for (const [k, col] of Object.entries(map)) {
    if (k in patch) row[col] = patch[k];
  }
  return row;
}

export async function loadProfile() {
  if (!SUPABASE_ENABLED) return stub.getProfile();
  const supabase = await sb();
  const { data: { user } } = await supabase.auth.getUser();
  // In Supabase mode, never fall back to the demo persona (Jane) — that leaks
  // prototype data to a real signed-in user. An unauthenticated caller (or a
  // sparse/absent profile row) gets a neutral empty profile instead.
  if (!user) return fromRow(null, null);
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return fromRow(data, user);
}

export async function saveProfile(patch) {
  if (!SUPABASE_ENABLED) return stub.saveProfile(patch);
  const supabase = await sb();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return loadProfile();
  // upsert (not update) so a first save also creates the row if the signup
  // trigger didn't (e.g. dashboard-created users).
  await supabase.from("profiles").upsert({ id: user.id, ...toRow(patch) });
  return loadProfile();
}
