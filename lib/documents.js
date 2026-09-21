// ── DOCUMENTS FACADE ─────────────────────────────────────────────────────────
// The checklist config is static (re-exported from the stub). Per-customer
// status + files switch between Supabase (document_status table + `documents`
// Storage bucket) and the localStorage prototype on SUPABASE_ENABLED.
//
// Real upload flow: file → Storage at documents/<uid>/<itemId>/..., row set to
// 'review'. Staff accept/reject from the back-office (admin swap) move it to
// 'accepted' / 'rejected'. The stub auto-accepts for a lively demo.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/documents";

export const {
  SECTIONS, BUSINESS_SECTION, CONSENTS, STATUS_META,
  ALL_ITEMS, REQUIRED_ITEMS, REQUIRED_TOTAL, TOTAL_ITEMS,
} = stub;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}
async function uid(supabase) {
  const { data } = await supabase.auth.getUser();
  return data.user?.id || null;
}

// { itemId: status } for the current user. Unset items default to "needed".
export async function loadDocStatus() {
  if (!SUPABASE_ENABLED) return stub.readDocStatus();
  const supabase = await sb();
  const id = await uid(supabase);
  if (!id) return {};
  // Scope to the current user explicitly. RLS already restricts a customer to
  // their own rows, but staff can read every row (is_staff() is OR'd into the
  // policy) — without this filter a staff member opening their own /account
  // would collapse all customers' statuses into one map.
  const { data } = await supabase
    .from("document_status")
    .select("item_id, status")
    .eq("profile_id", id);
  const out = {};
  ALL_ITEMS.forEach((i) => { out[i.id] = "needed"; });
  (data || []).forEach((r) => { out[r.item_id] = r.status; });
  return out;
}

// Persist the whole status map (stub only). In real mode status changes go
// through uploadDocument / staff review, never arbitrary client writes.
export function persistDocStatus(map) {
  if (!SUPABASE_ENABLED) stub.writeDocStatus(map);
}

// Upload a file for an item. Real: store the file + set the row to 'review'.
// Returns the new status.
export async function uploadDocument(itemId, file) {
  if (!SUPABASE_ENABLED) return "review";
  if (!file) throw new Error("No file selected");
  const supabase = await sb();
  const id = await uid(supabase);
  if (!id) throw new Error("Not signed in");
  const clean = (file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${id}/${itemId}/${Date.now()}-${clean}`;
  const { error } = await supabase.storage.from("documents").upload(path, file);
  if (error) throw new Error(error.message);
  const { error: ue } = await supabase
    .from("document_status")
    .upsert({ profile_id: id, item_id: itemId, status: "review", storage_path: path }, { onConflict: "profile_id,item_id" });
  if (ue) throw new Error(ue.message);
  return "review";
}

// Staff review action (used by the back-office once admin is swapped).
export async function reviewDocument(profileId, itemId, status, rejectionReason = null) {
  const supabase = await sb();
  const reviewer = await uid(supabase);
  const { error } = await supabase
    .from("document_status")
    .upsert({ profile_id: profileId, item_id: itemId, status, reviewed_by: reviewer, reviewed_at: new Date().toISOString(), rejection_reason: rejectionReason }, { onConflict: "profile_id,item_id" });
  if (error) throw new Error(error.message);
}

export async function documentsProgress() {
  if (!SUPABASE_ENABLED) return stub.documentsProgress();
  const s = await loadDocStatus();
  const done = REQUIRED_ITEMS.filter((i) => s[i.id] === "accepted").length;
  return { done, total: REQUIRED_TOTAL };
}

export async function documentsComplete() {
  if (!SUPABASE_ENABLED) return stub.documentsComplete();
  const s = await loadDocStatus();
  return REQUIRED_ITEMS.every((i) => s[i.id] === "accepted");
}
