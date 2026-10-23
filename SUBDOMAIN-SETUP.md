# Deploying the account + admin at `account.ownhomely.com`

Decided approach (2026-09-21): **standalone subdomain, not an in-repo merge.**
This Next.js app (customer account **and** staff admin) deploys as its own
Vercel project at **`account.ownhomely.com`**. `ownhomely.com` (Andrew's
marketing site) stays untouched. The two integrate through **links + one shared
Supabase database** — no shared codebase, no shared deploy.

> Supersedes the full in-repo merge described in `MERGE.md` (kept for history).

```
ownhomely.com  (Andrew's marketing site)
  │  "Log in" button ─────────────►  account.ownhomely.com/login
  │  /homes listings  ◄── reads ───   Supabase `homes` (public read)
  │                                        ▲ add/edit
account.ownhomely.com  (this app)          │
  ├─ /account   customer area              │
  └─ /admin     staff back-office ─────────┘  (manages the listings)
        └────────── Supabase (auth + data, one project) ──────────┘
```

Why this is clean: the app is **origin-agnostic** (all routes relative, no
hardcoded host); properties already live in Supabase with **public read**
(migration `0002`), so the admin here is the single source of truth and the
website just reads it.

---

## Part 1 — Deploy this app to Vercel (our side)

1. **Import the repo** into a new Vercel project:
   `github.com/lkanehomely/homely-customer-account-V2`. Framework preset:
   Next.js. Build/output defaults are correct.
2. **Environment variables** (Project → Settings → Environment Variables), for
   Production + Preview:

   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://lqccrszvgvkdfabglxar.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon key (public, RLS-protected) — same as `.env.local` |
   | `NEXT_PUBLIC_USE_SUPABASE` | `1` |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Required now** (this note supersedes the old "leave unset"). The partner team-member invite route (`/api/partner-member-invite`) uses it to send magic-link invites; without it that endpoint returns 500 and invitees get no email. Set it for Production + Preview. Server-only — keep it secret, never `NEXT_PUBLIC_`. |

   These mirror the local `.env.local`. Changing env vars requires a redeploy.
3. **Add the domain**: Project → Settings → Domains → add
   `account.ownhomely.com`. Vercel shows a **CNAME** target
   (`cname.vercel-dns.com`) — add that CNAME record for `account` at the DNS host
   for `ownhomely.com` (see Part 3, Andrew owns DNS). Vercel provisions TLS once
   the record resolves.
4. **Supabase is already set up** — same project serves local dev and prod:
   migrations `0001`–`0008` applied, 7 listings seeded, staff granted. Nothing
   DB-side to redo for the deploy.

## Part 2 — Supabase Auth URLs (so emails resolve to the subdomain)

Supabase → Authentication → URL Configuration:
- **Site URL**: `https://account.ownhomely.com`
- **Redirect URLs**: add `https://account.ownhomely.com/**` (and keep
  `http://localhost:3100/**` for local dev).

Without this, sign-up confirmation / password-reset email links point at the
wrong origin. (The app itself uses relative routes, so nothing else to change.)

Sessions are cookie-scoped to `account.ownhomely.com` — login happens on the
subdomain and stays there, which is exactly what we want; no cross-domain SSO
needed.

---

## Part 3 — For Andrew (the `ownhomely.com` marketing site)

Two small changes, no dependency on this app's code:

### 3a. Point the "Log in" button at the subdomain
```
<a href="https://account.ownhomely.com/login">Log in</a>
```
Customers sign in there and land on their account; staff land on `/admin`.

### 3b. DNS
Add a CNAME so the subdomain resolves to Vercel (target comes from the Vercel
Domains screen in Part 1):
```
account.ownhomely.com   CNAME   cname.vercel-dns.com
```

### 3c. Read live listings from Supabase (single source of truth)
The `homes` table is world-readable (anon key, RLS `select using (true)`), so the
marketing site can render `/homes` straight from it — an edit in the admin shows
up on the site with no double entry. Public, safe-to-ship values:

```
SUPABASE_URL  = https://lqccrszvgvkdfabglxar.supabase.co
SUPABASE_ANON = <the anon key — ask Lucas; it's the NEXT_PUBLIC_ one>
```

Server-side fetch (recommended — Next.js App Router, revalidate hourly):
```js
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// map DB row (snake_case) → the shape the listing cards expect (camelCase)
function fromRow(row) {
  const num = (v) => (v != null ? Number(v) : undefined);
  return {
    id: row.id, name: row.name, town: row.town, county: row.county,
    propertyType: row.property_type, beds: row.beds, baths: row.baths,
    sizeSqm: row.size_sqm, ber: row.ber, monthly: num(row.monthly),
    price: num(row.price), setupFee: num(row.setup_fee), term: row.term,
    status: row.status, remaining: row.remaining || undefined,
    availableFrom: row.available_from || undefined, tone: row.tone,
    photo: row.photo, gallery: row.gallery || [], features: row.features || [],
    types: (row.home_types || [])
      .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
      .map((t) => ({ name: t.name, spec: t.spec, rent: num(t.rent), option: num(t.option), note: t.note || undefined })),
    blurb: row.blurb,
  };
}

export async function getHomes() {
  const { data } = await supabase
    .from("homes")
    .select("*, home_types(*)")
    .order("created_at", { ascending: true });
  return (data || []).map(fromRow);
}
// Filter for the public site as needed, e.g. hide sold:
//   .neq("status", "sold")
```
Or plain REST (no SDK), same idea:
```
GET https://lqccrszvgvkdfabglxar.supabase.co/rest/v1/homes?select=*,home_types(*)&order=created_at
    headers: apikey: <anon>,  Authorization: Bearer <anon>
```

Property photos: seeded listings reference `/homes/*.jpg` (bundled with this app).
For the marketing site, either copy those image files across or, going forward,
upload new photos in the admin — they go to the public Supabase `homes-media`
bucket and come back as absolute URLs that work from any origin.

---

## Status checklist

- [x] App is origin-agnostic and deploy-ready
- [x] Supabase project migrated (`0001`–`0008`) + seeded + staff granted
- [x] Vercel project exists (`homely-customer-account-v2`, Andrew's team) + env vars set
      (`NEXT_PUBLIC_SUPABASE_URL` / `_ANON_KEY` / `NEXT_PUBLIC_USE_SUPABASE=1` across
      Production/Preview/Development; secret `SUPABASE_SERVICE_ROLE_KEY` left as-is)
- [x] Deployed to production and **verified live on Supabase** at
      `https://homely-customer-account-v2.vercel.app` (`/admin` → `/login` gate active)
- [ ] `account.ownhomely.com` domain added — **dashboard step** (CLI blocks agent domain
      actions): Vercel → project → Settings → Domains → Add `account.ownhomely.com`;
      it shows a CNAME target
- [ ] DNS: add that CNAME for `account` at `ownhomely.com`'s registrar (external DNS)
- [ ] Supabase Auth Site/Redirect URLs set to the subdomain (Part 2)
- [ ] Website "Log in" button repointed (3a) — can point at
      `homely-customer-account-v2.vercel.app` now, swap to `account.ownhomely.com` once DNS is live
- [ ] Website `/homes` reads Supabase (3c)
