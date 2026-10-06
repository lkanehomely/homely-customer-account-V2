// Partner self-service writes — editable contact details + team members.
// Supabase-backed when enabled; localStorage overlay in demo mode so the UX
// still works for staff preview / fresh installs.
//
// Team members go through two SECURITY DEFINER RPCs:
//  - add_partner_member(partner_id, email, role, name) — enforces admin
//    membership + looks up auth.users by email; inserts 'active' if the user
//    already has an auth row, else 'pending' which auto-links on sign-up.
//  - remove_partner_member(member_id) — same admin check.

import { SUPABASE_ENABLED } from "@/lib/supabase/env";

const CONTACT_KEY = (pid) => `homely.partner.contact.${pid}.v1`;
const TEAM_KEY    = (pid) => `homely.partner.team.${pid}.v1`;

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
  try {
    window.localStorage.setItem(CONTACT_KEY(partnerId), JSON.stringify({ ...clean, updatedAt: new Date().toISOString() }));
    return { ok: true, persisted: "local" };
  } catch (e) { return { ok: false, error: e?.message || "Couldn't save." }; }
}

export function applyContactOverlay(partner) {
  if (!partner?.id) return partner;
  const over = getContactOverlay(partner.id);
  if (!over) return partner;
  return { ...partner, contact: over.contact ?? partner.contact, email: over.email ?? partner.email, phone: over.phone ?? partner.phone };
}

// ── Team members ───────────────────────────────────────────────────────────
export async function listTeamMembers(partnerId) {
  if (!partnerId) return [];
  if (SUPABASE_ENABLED) {
    try {
      const supabase = await sb();
      const { data, error } = await supabase.from("partner_members")
        .select("id, auth_user_id, name, email, role, status, invited_at")
        .eq("partner_id", partnerId)
        .neq("status", "removed")
        .order("invited_at", { ascending: true });
      if (!error && data) {
        return data.map((m) => ({
          id: m.id, name: m.name, email: m.email, role: m.role,
          status: m.status, invitedAt: m.invited_at,
          pending: m.status === "pending" || !m.auth_user_id,
        }));
      }
    } catch {}
  }
  // Demo-mode fallback: per-partner localStorage overlay.
  if (typeof window === "undefined") return [];
  try { return JSON.parse(window.localStorage.getItem(TEAM_KEY(partnerId)) || "[]") || []; }
  catch { return []; }
}

export async function addTeamMember(partnerId, { name, email, role }) {
  if (!partnerId) return { ok: false, error: "No partner id" };
  const n = name?.trim(), e = email?.trim(), r = role?.trim() || "viewer";
  if (!n && !e) return { ok: false, error: "Name or email required." };
  if (!e || !/^\S+@\S+\.\S+$/.test(e)) return { ok: false, error: "Valid email required." };

  if (SUPABASE_ENABLED) {
    try {
      const supabase = await sb();
      const { data, error } = await supabase.rpc("add_partner_member", {
        p_partner_id: partnerId, p_email: e, p_role: r, p_name: n || null,
      });
      if (error) return { ok: false, error: error.message };
      const pending = data?.status === "pending";
      // If the invitee doesn't have an auth user yet, fire the magic-link
      // invite. Fire-and-forget: the member row is created regardless, and
      // the DB trigger will link whenever they do sign up.
      let inviteNote = null;
      if (pending) {
        try {
          const res = await fetch("/api/partner-member-invite", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ partnerId, email: e }),
          });
          if (!res.ok) {
            const j = await res.json().catch(() => ({}));
            inviteNote = j?.error || "Member added as pending; invite email could not be sent.";
          }
        } catch { inviteNote = "Member added as pending; invite email could not be sent."; }
      }
      return { ok: true, member: data, pending, persisted: "live", inviteNote };
    } catch (err) { return { ok: false, error: err?.message || "Couldn't add member." }; }
  }
  // Local fallback.
  const list = (() => { try { return JSON.parse(window.localStorage.getItem(TEAM_KEY(partnerId)) || "[]") || []; } catch { return []; } })();
  if (list.some((m) => m.email.toLowerCase() === e.toLowerCase())) return { ok: false, error: "That email is already on the team." };
  const member = { id: crypto.randomUUID?.() || `m_${Date.now()}`, name: n, email: e, role: r, status: "pending", pending: true, invitedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(TEAM_KEY(partnerId), JSON.stringify([...list, member]));
    return { ok: true, member, pending: true, persisted: "local" };
  } catch (err) { return { ok: false, error: err?.message || "Couldn't save." }; }
}

export async function removeTeamMember(partnerId, memberId) {
  if (!partnerId) return { ok: false };
  if (SUPABASE_ENABLED) {
    try {
      const supabase = await sb();
      const { error } = await supabase.rpc("remove_partner_member", { p_member_id: memberId });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch (e) { return { ok: false, error: e?.message || "Couldn't remove." }; }
  }
  const list = (() => { try { return JSON.parse(window.localStorage.getItem(TEAM_KEY(partnerId)) || "[]") || []; } catch { return []; } })();
  try {
    window.localStorage.setItem(TEAM_KEY(partnerId), JSON.stringify(list.filter((m) => m.id !== memberId)));
    return { ok: true };
  } catch { return { ok: false }; }
}

// Does the signed-in user have admin role on this partner? Determines whether
// the Team Members card shows add / remove controls or renders read-only.
export async function isPartnerAdmin(partnerId) {
  if (!partnerId || !SUPABASE_ENABLED) return true; // demo mode: always admin
  try {
    const supabase = await sb();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const isStaff = (user.app_metadata?.role || user.user_metadata?.role) === "staff";
    if (isStaff) return true;
    const { data } = await supabase.from("partner_members")
      .select("role, status")
      .eq("partner_id", partnerId)
      .eq("auth_user_id", user.id)
      .limit(1).maybeSingle();
    return !!data && data.status === "active" && data.role === "admin";
  } catch { return false; }
}
