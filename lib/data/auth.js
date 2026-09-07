// ── BACKEND SEAM: AUTH ───────────────────────────────────────────────────────
// Front-end-only stub so the logged-in area is navigable now. There is NO real
// authentication here — do not treat it as secure. When merging into the Homely
// repo, replace this with the site's real auth (e.g. NextAuth / Supabase Auth /
// Clerk). The account UI only needs: getCurrentUser(), signIn(), signOut().
//
// For the prototype we persist a flag in localStorage so the "Log in" flow and
// the account gate behave believably across refreshes.

import { getProfile, fullName, initials } from "./profile";

const KEY = "homely.demoAuth";

export function isSignedIn() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function getCurrentUser() {
  if (!isSignedIn()) return null;
  // Name/contact come from the shared profile record so edits feed through to
  // the header, greeting and application.
  const p = getProfile();
  return { name: p.firstName, fullName: fullName(p), email: p.email, initials: initials(p) };
}

export function signIn() {
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, "1");
}

export function signOut() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
}
