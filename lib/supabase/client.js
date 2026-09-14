// Browser Supabase client (client components / "use client").
// Reads the anon key; all access is RLS-scoped to the signed-in user.
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./env";

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
