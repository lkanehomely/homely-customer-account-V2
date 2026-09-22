// ── TENANT AGREEMENTS (customer-facing) ──────────────────────────────────────
// The executed agreements Homely shares with the occupier of a home — their
// tenancy agreement and purchase option agreement (whatever staff marked
// tenant-visible on the property). RLS on partner_documents restricts the read
// to the tenant's own home + tenant_visible rows, so a plain select is safe.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

export async function getTenantAgreements() {
  if (!SUPABASE_ENABLED) return [];
  try {
    const supabase = await sb();
    const { data, error } = await supabase
      .from("partner_documents")
      .select("id, title, category, doc_date, size, storage_path")
      .eq("tenant_visible", true)
      .order("doc_date", { ascending: false });
    if (error) return [];
    return (data || []).map((d) => ({ id: d.id, title: d.title, category: d.category, date: d.doc_date, size: d.size, storagePath: d.storage_path }));
  } catch { return []; }
}

// Short-lived signed URL for a tenant agreement in the private bucket.
export async function getAgreementUrl(storagePath) {
  if (!storagePath || !SUPABASE_ENABLED) return null;
  try {
    const supabase = await sb();
    const { data, error } = await supabase.storage.from("partner-docs").createSignedUrl(storagePath, 120);
    return error ? null : data.signedUrl;
  } catch { return null; }
}
