// Partner self-service writes — editable contact details + team members.
// When SUPABASE_ENABLED and the partner tables exist, writes go to Supabase;
// otherwise (staff preview, sample mode) they persist in a per-partner
// localStorage overlay so the UX works end-to-end during the pre-launch
// phase. The overlay keys by partner id, so a real partner never sees a
// previewer's edits.

import { SUPABASE_ENABLED } from "@/lib/supabase/env";

const CONTACT_KEY = (pid) => `homely.partner.contact.${pid}.v1`;
const TEAM_KEY = (pid) => `homely.partner.team.${pid}.v1`;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// ── Contact details ────────────────────────────────────────────────────────
export function getContactOverlay(partnerId) {
  if (typeof window === "undefined" || !partnerId) return null;
  try { return JSON.parse(window.localStorage.getItem(CONTACT_KEY(partnerId)) || "null"); }
  catch { return null; }
}

export async function updatePartnerContact(partnerId, patch) {
  if (!partnerId) return { ok: false, error: "No partner id" };
  const clean = { contact: patch.contact?.trim() || null, email: patch.email?.trim() || null, phone: patch.phone?.trim() || null };
  if (SUPABASE_ENABLED) {
    try {
      const supabase = await sb();
      const { error } = await supabase.from("partners").update(clean).eq("id", partnerId);
      if (!error) return { ok: true, persisted: "live" };
    } catch {}
  }
  // Local overlay fallback.
  try {
    window.localStorage.setItem(CONTACT_KEY(partnerId), JSON.stringify({ ...clean, updatedAt: new Date().toISOString() }));
    return { ok: true, persisted: "local" };
  } catch (e) {
    return { ok: false, error: e?.message || "Couldn't save." };
  }
}

// Merge the live partner record with any local overlay so edits are visible
// across refreshes before Supabase persistence lands.
export function applyContactOverlay(partner) {
  if (!partner?.id) return partner;
  const over = getContactOverlay(partner.id);
  if (!over) return partner;
  return {
    ...partner,
    contact: over.contact ?? partner.contact,
    email: over.email ?? partner.email,
    phone: over.phone ?? partner.phone,
  };
}

// ── Team members ───────────────────────────────────────────────────────────
export function listTeamMembers(partnerId) {
  if (typeof window === "undefined" || !partnerId) return [];
  try { return JSON.parse(window.localStorage.getItem(TEAM_KEY(partnerId)) || "[]") || []; }
  catch { return []; }
}

export function addTeamMember(partnerId, { name, email, role }) {
  if (!partnerId) return { ok: false, error: "No partner id" };
  const n = name?.trim(), e = email?.trim(), r = role?.trim() || "Viewer";
  if (!n) return { ok: false, error: "Name required." };
  if (!e || !/^\S+@\S+\.\S+$/.test(e)) return { ok: false, error: "Valid email required." };
  const list = listTeamMembers(partnerId);
  if (list.some((m) => m.email.toLowerCase() === e.toLowerCase())) return { ok: false, error: "That email is already on the team." };
  const member = { id: crypto.randomUUID?.() || `m_${Date.now()}`, name: n, email: e, role: r, status: "invited", invitedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(TEAM_KEY(partnerId), JSON.stringify([...list, member]));
    return { ok: true, member };
  } catch (err) { return { ok: false, error: err?.message || "Couldn't save." }; }
}

export function removeTeamMember(partnerId, memberId) {
  if (!partnerId) return { ok: false };
  const list = listTeamMembers(partnerId);
  try {
    window.localStorage.setItem(TEAM_KEY(partnerId), JSON.stringify(list.filter((m) => m.id !== memberId)));
    return { ok: true };
  } catch { return { ok: false }; }
}
