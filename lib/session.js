// ── AUTH / SESSION FACADE (client) ───────────────────────────────────────────
// The single place the UI asks "who is signed in?" and performs sign in / out.
// It switches between real Supabase auth and the localStorage prototype stub on
// SUPABASE_ENABLED, so screens never branch on the backend. All functions are
// async so callers work the same in either mode.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import {
  getCurrentUser as stubUser,
  signIn as stubSignIn,
  signOut as stubSignOut,
} from "@/lib/data/auth";

// Lazily construct the browser client only when Supabase is enabled, so builds
// with the flag off don't ship the Supabase SDK to users.
async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// Normalise a Supabase auth user into the shape the UI expects. Name/contact
// come from user_metadata for now; once profile.js is swapped to the profiles
// table (Stage B), that becomes the source for the display name.
function normalize(user) {
  const md = user.user_metadata || {};
  const first = md.first_name || md.firstName || "";
  const last = md.last_name || md.lastName || "";
  const email = user.email || "";
  const base = first || (email ? email.split("@")[0] : "there");
  const fullName = `${first} ${last}`.trim() || base;
  const initials = `${first[0] || base[0] || "?"}${last[0] || ""}`.toUpperCase();
  const role = user.app_metadata?.role || "customer";
  return {
    name: first || base,
    fullName,
    email,
    initials,
    role,
    isStaff: role === "staff",
    isPartner: role === "partner",
  };
}

// The signed-in user, or null. Awaitable in both modes.
export async function currentUser() {
  if (!SUPABASE_ENABLED) return stubUser();
  const { data } = await (await sb()).auth.getUser();
  return data.user ? normalize(data.user) : null;
}

// Fire the server-side "account opened" alert without blocking or breaking the
// sign-in flow. Best-effort: the server decides who/whether to notify, and any
// error here is swallowed so a Slack hiccup can never fail a login.
function fireAccountOpenedAlert(method) {
  try {
    fetch("/api/notify-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

export async function signInWithPassword(email, password) {
  if (!SUPABASE_ENABLED) {
    stubSignIn();
    return { ok: true, error: null };
  }
  const { error } = await (await sb()).auth.signInWithPassword({ email, password });
  if (!error) fireAccountOpenedAlert("password");
  return { ok: !error, error: error?.message || null };
}

export async function signUpWithPassword(email, password, profile = {}) {
  if (!SUPABASE_ENABLED) {
    const { startFreshDemoAccount } = await import("@/lib/demoAccount");
    startFreshDemoAccount({ firstName: profile.first_name, lastName: profile.last_name, email });
    stubSignIn();
    return { ok: true, error: null, needsConfirm: false };
  }
  const { data, error } = await (await sb()).auth.signUp({
    email,
    password,
    options: { data: profile },
  });
  // With email confirmation on, signUp returns a user but no session yet.
  return { ok: !error, error: error?.message || null, needsConfirm: !!data?.user && !data?.session };
}

export async function signOut() {
  if (!SUPABASE_ENABLED) {
    stubSignOut();
    return;
  }
  await (await sb()).auth.signOut();
}

// Set or change the signed-in user's password. Lets a customer who arrived via a
// magic link add a password so they can sign in without one next time.
export async function setPassword(password) {
  if (!password || password.length < 8) {
    return { ok: false, error: "Use at least 8 characters." };
  }
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  const { error } = await (await sb()).auth.updateUser({ password });
  return { ok: !error, error: error?.message || null };
}
