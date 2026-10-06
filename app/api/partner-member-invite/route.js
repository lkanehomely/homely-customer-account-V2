// Server-side invite endpoint for brand-new partner member emails.
// Called after add_partner_member() has staged a pending row; this fires the
// Supabase magic-link invite so the invitee gets an email. The auth.users
// trigger (link_pending_partner_members) then links them on first sign-up.
//
// Requires env: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
// (set the service role key in Vercel; it never ships to the client).
//
// Access control: the caller's bearer token (from the browser Supabase
// session cookie) must identify a user who is EITHER staff OR an active
// admin member of the target partner. We delegate the check to the
// authenticated client; if either lookup succeeds, we proceed with the
// service-role invite.

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ ok: false, error: "Invite endpoint not configured on the server (SUPABASE_SERVICE_ROLE_KEY)." }, { status: 500 });
  }

  const body = await req.json().catch(() => ({}));
  const { partnerId, email, redirectTo } = body || {};
  if (!partnerId || !email || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "partnerId and valid email required" }, { status: 400 });
  }

  // Authenticated client (reads the user's cookie) — we use it to check that
  // THEY are allowed to invite someone to this partner.
  const { createServerClient } = await import("@supabase/ssr");
  const cookieStore = await cookies();
  const authed = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll() {},
    },
  });
  const { data: { user } } = await authed.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "not signed in" }, { status: 401 });

  const isStaff = (user.app_metadata?.role || user.user_metadata?.role) === "staff";
  let allowed = isStaff;
  if (!allowed) {
    const { data } = await authed
      .from("partner_members")
      .select("id")
      .eq("partner_id", partnerId)
      .eq("auth_user_id", user.id)
      .eq("role", "admin")
      .eq("status", "active")
      .maybeSingle();
    allowed = !!data;
  }
  if (!allowed) return NextResponse.json({ ok: false, error: "not authorised" }, { status: 403 });

  // Service-role client fires the actual invite.
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error } = await admin.auth.admin.inviteUserByEmail(email, redirectTo ? { redirectTo } : undefined);
  if (error) {
    // 422 usually means the user already exists in auth — the DB trigger will
    // link them next time anyway, and the pending partner_members row is in
    // place, so treat as success for UX.
    if (/registered|exists|already/i.test(error.message || "")) {
      return NextResponse.json({ ok: true, note: "user already exists; linking will happen on next sign-in" });
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
