// ── APPLICATIONS FACADE ──────────────────────────────────────────────────────
// Applying for a specific home. Switches between the Supabase `applications`
// table and the localStorage stub on SUPABASE_ENABLED. The admin reads the same
// table. applyForHome stays the single CRM integration point (HubSpot deal — TODO).
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/applications";

export const APPLICATION_STATUS_LABEL = stub.APPLICATION_STATUS_LABEL;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}
async function uid(s) {
  const { data } = await s.auth.getUser();
  return data.user?.id || null;
}

export async function getApplications() {
  if (!SUPABASE_ENABLED) return stub.getApplications();
  const s = await sb(); const id = await uid(s); if (!id) return [];
  const { data } = await s.from("applications").select("home_id, status, applicant, created_at").eq("profile_id", id).order("created_at", { ascending: false });
  return (data || []).map((r) => ({ homeId: r.home_id, status: r.status, applicant: r.applicant, at: r.created_at }));
}

export async function hasApplied(homeId) {
  if (!SUPABASE_ENABLED) return stub.hasApplied(homeId);
  const s = await sb(); const id = await uid(s); if (!id) return false;
  const { data } = await s.from("applications").select("id").eq("profile_id", id).eq("home_id", homeId).maybeSingle();
  return !!data;
}

export async function applyForHome(homeId, applicant = {}) {
  if (!SUPABASE_ENABLED) return stub.applyForHome(homeId, applicant);
  const s = await sb(); const id = await uid(s); if (!id) return { ok: false };
  // TODO(crm): also create/update the HubSpot deal for this applicant × home.
  const { error } = await s.from("applications").insert({ profile_id: id, home_id: homeId, status: "under-review", applicant });
  if (error) throw new Error(error.message);
  return { ok: true, homeId, status: "under-review" };
}
