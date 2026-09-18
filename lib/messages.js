// ── MESSAGES FACADE ──────────────────────────────────────────────────────────
// Advisor ↔ customer thread. ADVISOR + SUGGESTIONS are static (re-exported).
// The thread + unread switch between the Supabase `messages` table and the
// localStorage stub on SUPABASE_ENABLED. On the real backend the advisor's
// replies come from the back-office (admin) — no simulated auto-reply.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/messages";

export const ADVISOR = stub.ADVISOR;
export const SUGGESTIONS = stub.SUGGESTIONS;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}
async function uid(s) {
  const { data } = await s.auth.getUser();
  return data.user?.id || null;
}
const mapRow = (r) => ({ from: r.sender, at: r.created_at, text: r.body });

export async function loadThread() {
  if (!SUPABASE_ENABLED) return stub.getThread();
  const s = await sb();
  const id = await uid(s);
  if (!id) return [];
  const { data } = await s.from("messages").select("sender, body, created_at").eq("profile_id", id).order("created_at", { ascending: true });
  return (data || []).map(mapRow);
}

export async function sendCustomerMessage(text) {
  if (!SUPABASE_ENABLED) return stub.sendMessage(text);
  const s = await sb();
  const id = await uid(s);
  if (!id) return [];
  const { error } = await s.from("messages").insert({ profile_id: id, sender: "customer", body: text });
  if (error) throw new Error(error.message);
  return loadThread();
}

export async function getUnread() {
  if (!SUPABASE_ENABLED) return stub.getUnread();
  const s = await sb();
  const id = await uid(s);
  if (!id) return 0;
  const { count } = await s.from("messages").select("id", { count: "exact", head: true }).eq("profile_id", id).eq("sender", "advisor").is("read_at", null);
  return count || 0;
}

export async function markRead() {
  if (!SUPABASE_ENABLED) return stub.markRead();
  const s = await sb();
  const id = await uid(s);
  if (!id) return;
  await s.from("messages").update({ read_at: new Date().toISOString() }).eq("profile_id", id).eq("sender", "advisor").is("read_at", null);
}
