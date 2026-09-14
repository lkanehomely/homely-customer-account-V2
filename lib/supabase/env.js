// Whether the real Supabase backend is wired up. While false, the app keeps
// running on the localStorage prototype stub (see lib/demo.js / lib/data/*).
// This lets Stage A land without breaking the running prototype: the helpers
// below exist and build, but nothing calls them until you flip the flag.
export const SUPABASE_ENABLED =
  process.env.NEXT_PUBLIC_USE_SUPABASE === "1" &&
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
