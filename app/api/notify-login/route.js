// Server-side "account opened" alert endpoint.
// The client calls this (best-effort) right after a successful password sign-in.
// We re-read the session from the request cookies and derive WHO signed in on
// the server, the request body carries no identity, so the alert can't be
// spoofed by posting a fake name/email.
//
// Requires env: NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY (to
// read the session) and SLACK_WEBHOOK_URL (where the alert goes). A missing
// webhook is handled gracefully by the notifier, this route still returns 200.

import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/supabase/server";
import { notifyAccountOpened } from "@/lib/notify/slack";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const user = await getServerUser();
  // Not signed in → nothing to report. Not an error: a login could race this.
  if (!user) return NextResponse.json({ ok: true, skipped: "no-session" });

  const body = await req.json().catch(() => ({}));
  const method = typeof body?.method === "string" ? body.method : "password";

  const result = await notifyAccountOpened(user, { method });
  return NextResponse.json({ ok: true, notified: result.ok, skipped: result.skipped });
}
