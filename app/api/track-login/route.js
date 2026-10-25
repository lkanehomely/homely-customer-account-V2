// Login tracker — POSTed by <LoginTracker/> (components/LoginTracker.jsx)
// once per browser session after a sign-in. Records the login in
// public.login_events (migration 0030) under the user's own RLS scope and
// tells the team on Slack.
//
// Env: SLACK_WEBHOOK_URL (optional) — Slack incoming webhook. Without it, and
// with RESEND_API_KEY set, the alert goes by email instead (NOTIFY_EMAIL,
// default info@ownhomely.com, from VERIFY_FROM). With neither, logins are still
// recorded, just not announced.
//
// Dedupe: login_events.session_id is unique (the Supabase JWT session claim),
// so a second ping for the same session is a no-op and does not re-alert.

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const METHODS = new Set(["password", "signup", "link", "session"]);

function decodeJwtPayload(token) {
  try {
    const part = String(token || "").split(".")[1];
    const json = Buffer.from(part.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return {};
  }
}

// "Chrome on iPhone" style summary; the full string is stored anyway.
function describeUa(ua = "") {
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "";
  return [browser, os].filter(Boolean).join(" on ") || "unknown device";
}

// Team alert: Slack when a webhook is configured, otherwise email via Resend.
async function notifyTeam(text) {
  const hook = process.env.SLACK_WEBHOOK_URL;
  if (hook) {
    try {
      const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      return r.ok ? "slack" : false;
    } catch (e) {
      console.error("Slack notify failed:", e.message);
      return false;
    }
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const to = process.env.NOTIFY_EMAIL || "info@ownhomely.com";
  const from = process.env.VERIFY_FROM || "Homely <onboarding@resend.dev>";
  // Slack mrkdwn → plain text / simple HTML for the email.
  const plain = text.replace(/\*([^*]+)\*/g, "$1").replace(/<([^|>]+)\|([^>]+)>/g, "$2: $1");
  const html = text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*([^*]+)\*/g, "<strong>$1</strong>")
    .replace(/&lt;([^|]+)\|([^&]+)&gt;/g, '<a href="$1">$2</a>')
    .replace(/\n/g, "<br/>");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from, to,
        subject: plain.split("\n")[0].replace(/^[^\w]+/, "").slice(0, 120),
        text: plain,
        html: `<div style="font-family:'Segoe UI',system-ui,sans-serif;font-size:14px;line-height:1.6;color:#1A2036">${html}</div>`,
      }),
    });
    if (!r.ok) console.error("Resend notify failed:", r.status, await r.text().catch(() => ""));
    return r.ok ? "email" : false;
  } catch (e) {
    console.error("Email notify failed:", e.message);
    return false;
  }
}

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, error: "not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const method = METHODS.has(body?.method) ? body.method : "session";

  // Session id comes from the server-side cookie session, never from the body.
  const { data: { session } } = await supabase.auth.getSession();
  const sessionId = decodeJwtPayload(session?.access_token).session_id || null;

  const role = user.app_metadata?.role === "staff" ? "staff" : user.app_metadata?.role === "partner" ? "partner" : "customer";
  const md = user.user_metadata || {};
  const name = `${md.first_name || ""} ${md.last_name || ""}`.trim() || user.email || "Someone";
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || null;
  const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);
  const country = req.headers.get("x-vercel-ip-country") || null;
  const city = req.headers.get("x-vercel-ip-city") || null;

  // Record it. ignoreDuplicates => the same session_id never creates a second
  // row (and never re-alerts). If the table isn't there yet (migration 0030
  // not applied) we still alert, so tracking degrades to Slack-only.
  let recorded = false;
  let fresh = true;
  const { data, error } = await supabase
    .from("login_events")
    .upsert(
      { user_id: user.id, session_id: sessionId, email: user.email, role, method, ip, user_agent: userAgent },
      { onConflict: "session_id", ignoreDuplicates: true }
    )
    .select("id");
  if (error) {
    console.error("login_events insert failed:", error.message);
  } else {
    recorded = true;
    fresh = Array.isArray(data) && data.length > 0;
  }

  let alerted = false;
  if (fresh) {
    const where = [city && decodeURIComponent(city), country].filter(Boolean).join(", ");
    const methodLabel = { password: "password", signup: "new account", link: "magic link", session: "existing session" }[method];
    alerted = await notifyTeam(
      `🔐 *${name}* (${user.email}) signed in to the ${role === "customer" ? "customer" : role} portal via ${methodLabel}` +
      ` — ${describeUa(userAgent)}${where ? ` · ${where}` : ""}${ip ? ` · ${ip}` : ""}` +
      `\n<https://account.ownhomely.com/admin/logins|Open login history>`
    );
  }

  return NextResponse.json({ ok: true, recorded, fresh, alerted });
}
