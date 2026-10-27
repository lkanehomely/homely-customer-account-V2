# Slack "account opened" alerts

Posts a message to a Homely Slack channel each time a **customer or partner**
signs in to the account portal. Staff sign-ins are intentionally not alerted
(internal noise).

## How it works

| Piece | File |
|---|---|
| Notifier (reads `SLACK_WEBHOOK_URL`, posts, fails soft) | `lib/notify/slack.js` |
| Password sign-in hook (client fires best-effort) | `lib/session.js` → `/api/notify-login` |
| Alert endpoint (re-reads session server-side, can't be spoofed) | `app/api/notify-login/route.js` |
| Magic-link / invite / OAuth hook (server-side) | `app/auth/confirm/route.js` |

- Identity (name, email, role) is derived **server-side** from the authenticated
  Supabase user — the client never supplies it, so alerts can't be forged.
- If `SLACK_WEBHOOK_URL` is unset, nothing is sent and **login still works** — the
  notifier just logs a warning and returns.
- The alerts only fire when the real backend is on (`NEXT_PUBLIC_USE_SUPABASE=1`);
  in demo mode there is no real sign-in to report.

## Setup (to turn it on)

1. In Homely Slack: **Apps → Incoming Webhooks → Add to Slack**, pick the target
   channel, and copy the webhook URL (`https://hooks.slack.com/services/...`).
2. In Vercel → project **homely-customer-account-v2** → **Settings → Environment
   Variables**, add `SLACK_WEBHOOK_URL` = that URL, scope **Production** (add
   Preview too if you want alerts from preview deploys).
3. Redeploy (env var changes need a new deploy to take effect).

To disable: remove the variable (or leave it blank) and redeploy.

## Privacy note

The alert contains the signing-in person's **name and email** (PII). Only point
`SLACK_WEBHOOK_URL` at a channel inside the Homely workspace that the team is
comfortable receiving that in.
