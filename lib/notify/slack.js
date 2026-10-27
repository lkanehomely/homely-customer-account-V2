// ── NOTIFY: SLACK ────────────────────────────────────────────────────────────
// Server-only. Posts team alerts to a Homely Slack channel via an *incoming
// webhook*. The webhook URL is a secret, it lives in SLACK_WEBHOOK_URL and must
// never ship to the browser (import this only from route handlers / server
// code).
//
// Design rules:
//   • Fail soft. If the webhook isn't configured, or Slack is briefly down, we
//     log and move on. A notification must NEVER break the thing it reports on
//     (e.g. a customer signing in).
//   • Identity is derived server-side from the authenticated Supabase user, so
//     the alert can't be spoofed by a crafted client request.
//
// First consumer: "account opened" alerts when a customer or partner signs in.

const WEBHOOK = process.env.SLACK_WEBHOOK_URL;

// Which roles we alert on. Customers and partners are the audiences we care
// about; internal staff sign-ins would just be noise. Widen this if that
// changes.
const NOTIFY_ROLES = new Set(["customer", "partner"]);

const ROLE_LABEL = {
  customer: "Customer",
  partner: "Partner",
  staff: "Staff",
};

// POST a Slack message payload to the incoming webhook. Returns a small result
// object instead of throwing, so callers can stay best-effort.
export async function postToSlack(payload) {
  if (!WEBHOOK) {
    console.warn("[notify/slack] SLACK_WEBHOOK_URL not set, skipping notification.");
    return { ok: false, skipped: true };
  }
  try {
    const res = await fetch(WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // Don't let a slow Slack hang a login response.
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error(`[notify/slack] webhook responded ${res.status}`);
      return { ok: false, status: res.status };
    }
    return { ok: true };
  } catch (err) {
    console.error("[notify/slack] post failed:", err?.message || err);
    return { ok: false, error: err?.message || String(err) };
  }
}

// Build a readable display name from a Supabase user's metadata. Mirrors the
// normalisation in lib/session.js so Slack and the UI agree on names.
function displayName(user) {
  const md = user?.user_metadata || {};
  const first = md.first_name || md.firstName || "";
  const last = md.last_name || md.lastName || "";
  const email = user?.email || "";
  const base = first || (email ? email.split("@")[0] : "Someone");
  return `${first} ${last}`.trim() || base;
}

// Alert that a Homely account was opened (a customer or partner signed in).
// `user` is an authenticated Supabase user object. `method` is a short human
// label for how they got in ("password", "magic link", …).
//
// Returns { ok, skipped?, reason? }. Never throws.
export async function notifyAccountOpened(user, { method } = {}) {
  if (!user) return { ok: false, skipped: true, reason: "no-user" };

  const role = user.app_metadata?.role || user.user_metadata?.role || "customer";
  if (!NOTIFY_ROLES.has(role)) {
    return { ok: false, skipped: true, reason: `role-not-watched:${role}` };
  }

  const name = displayName(user);
  const email = user.email || "unknown";
  const roleLabel = ROLE_LABEL[role] || role;
  const how = method ? ` · ${method}` : "";

  const fallback = `Homely account opened — ${name} (${email}) · ${roleLabel}${how}`;

  return postToSlack({
    text: `🔓 ${fallback}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*🔓 Homely account opened*\n*${name}* (${email})`,
        },
        fields: [
          { type: "mrkdwn", text: `*Role*\n${roleLabel}` },
          { type: "mrkdwn", text: `*How*\n${method || "sign-in"}` },
        ],
      },
    ],
  });
}
