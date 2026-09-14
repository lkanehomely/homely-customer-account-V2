// Real auth actions, backed by Supabase Auth. These are the replacements for
// the localStorage stub in lib/data/auth.js. Wire the login page + AccountShell
// to these at the switchover (they are not called while SUPABASE_ENABLED is off).
"use client";

import { createClient } from "./client";

export async function signInWithPassword(email, password) {
  const supabase = createClient();
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithPassword(email, password, profile = {}) {
  const supabase = createClient();
  // profile fields land in user_metadata; the DB trigger seeds a profile row,
  // and a first-login step reconciles these into public.profiles.
  return supabase.auth.signUp({
    email,
    password,
    options: { data: profile },
  });
}

// Passwordless magic-link sign-in.
export async function signInWithOtp(email) {
  const supabase = createClient();
  return supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}/account` },
  });
}

export async function signOut() {
  const supabase = createClient();
  return supabase.auth.signOut();
}

// Current user on the client (null when signed out).
export async function getUser() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
