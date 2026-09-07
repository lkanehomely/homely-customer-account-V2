# Homely customer account — handover

The logged-in customer account that sits behind the **Log in** button on
[homely-website](https://homely-website.vercel.app). Built as a complete,
on-brand **front-end** with every backend touch-point isolated behind a "seam"
so it can be wired to real services and folded into the website.

- **Repo:** `github.com/lkanehomely/homely-customer-account-V2`
- **Live behaviour today:** fully clickable prototype — no real auth, data is
  per-device (`localStorage`), documents/uploads and CRM/scheduler are simulated.
- Companion docs: **[AUDIT.md](./AUDIT.md)** (QA + findings), **[README.md](./README.md)** (quick overview).

---

## 1. Run it locally

```bash
npm install
npm run dev        # http://localhost:3100
```

Any email/password signs you in (demo stub). If Node isn't on your PATH it's via
nvm: `export PATH="$HOME/.nvm/versions/node/v24.19.0/bin:$PATH"`.

> Note: don't run `npm run build` while `npm run dev` is running — it corrupts the
> dev server's `.next`. Stop dev, build, then restart dev.

## 2. Stack & structure

Next.js 15 (App Router) · React 19 · JavaScript · inline styles + a shared kit.
No CSS framework. Fonts: Poppins (all UI) + the serif wordmark logo. Brand
tokens (forest green / coral / cream) live in one file.

```
app/
  layout.jsx            root layout + Poppins + globals.css   (drop on merge)
  page.jsx  login/       redirect to /account + the sign-in stub (drop/rewire on merge)
  account/               the whole logged-in area
    layout.jsx           AccountShell (nav + auth gate)
    page.jsx  journey/ documents/ homes/ homes/[id]/ calculator/
    saved/ payments/ messages/ updates/ account/
components/              AccountShell, HomeCard, RingHouse, Modal, Achievements, fx, ui/kit, brand/Logo
lib/
  theme.js               brand tokens (map 1:1 to the website's on merge)
  data/*.js              ── BACKEND SEAMS ── (see §4)
public/homes/*           home photos (real, from the website)
```

## 3. The screens

Overview · My journey · Documents · Available homes (+ home detail) ·
Affordability calculator · My Saved Homes · Payments · Messages · Account · Login.
All responsive (desktop sidebar → mobile bottom-nav + "More" sheet), production
build is clean.

---

## 4. Going from prototype → a real account (the backend)

**Yes, this needs a backend.** Today every read/write goes through a function in
`lib/data/*.js` that uses `localStorage`. That's deliberate — each of those files
is the single place to swap in real services. A real account needs **three**
pieces plus your existing integrations:

### 4a. Authentication (the foundation)
Real identity + sessions. Every row of data is keyed to a user id, and
`/account/*` must be gated **server-side** (middleware), not just in the client.
Recommended: **Supabase Auth**, or Clerk / NextAuth. Replace `lib/data/auth.js`.

### 4b. A database (Postgres) — stores the account state
This is what your question is really about. **Yes** — saved properties, messages,
documents, and account/contact details all need to persist server-side so they
survive across devices, are visible to your team, and are secure. Recommended:
**Postgres** with per-user Row-Level Security. Suggested tables and the seam each
one replaces:

| Data | Seam file today | Table(s) | System of record |
|------|-----------------|----------|------------------|
| Contact / profile / co-applicant / prefs | `profile.js` | `profiles` | App DB (sync to CRM) |
| Saved homes | `savedHomes.js` | `saved_homes` | App DB |
| Viewed homes + booked viewings | `savedHomes.js` | `home_activity` | App DB |
| Waitlist joins | `savedHomes.js` | `waitlist` | App DB |
| Applications ("apply for this home") | `applications.js` | `applications` | **CRM** (mirror in DB) |
| Document statuses + files | `documents.js` | `documents` (+ object storage) | App DB + storage |
| Messages thread | `messages.js` | `messages`, `message_reads` | App DB (deliver to CRM) |
| Payments / ledger / plan | `payments.js` | `payments`, `plan` | **Finance/CRM** (read-only in app) |
| Milestones "seen" flags | `celebrations.js` | `celebrations` | App DB |
| Journey / progress | `journey.js`, `progress.js` | derived from `applications` + `plan` | derived |

Contact details are shared with the application, so `profiles` is the source of
truth the account edits and the application reads (already modelled this way in
the UI).

### 4c. File / object storage — for the actual documents
The database stores document **metadata** (which item, status, uploaded-at); the
files themselves (passport scans, payslips, bank statements) go in **object
storage** — Supabase Storage / S3 / Cloudflare R2 — accessed via short-lived
signed URLs. Never store files in the DB or expose public URLs. These are
sensitive personal documents: encrypt at rest, restrict access to the owner +
authorised reviewers, and keep an audit trail.

### 4d. Integrations (mostly already scoped as seams)
- **Homes** (`homes.js`) — read from the website's existing `/homes` source; don't duplicate.
- **Blog / updates** (`blog.js`) — read the site's blog index.
- **Viewing scheduler** (`scheduling.js`) — HubSpot meetings today (CRM-agnostic).
- **Applications → CRM** (`applications.js`) — create/update the development-board
  record + notify the review team.
- **Messages → CRM** — deliver customer messages to the assigned advisor.

### 4e. Recommended shape (least effort on Vercel)
**Supabase** (Postgres + Auth + Storage + Row-Level Security) alongside the
Next.js app on Vercel is the lowest-ops path: RLS enforces "a customer only sees
their own rows", storage handles documents, and it drops straight into Next.js
server actions / route handlers. Alternative: Vercel Postgres + Clerk + Vercel
Blob. Keep a thin **integration layer** for HubSpot so the CRM can change later.

**Who owns what:** let the app DB be the system of record for app-native state
(saved homes, messages, document uploads, preferences); **read** application
status, payments and the rent-to-own plan from the CRM/finance system so the
account never disagrees with your back office.

### 4f. How the swap actually works
For each `lib/data/*.js` function, keep the **signature** and replace the body
with a server call (server action or `/api` route) that reads/writes the DB as
the authenticated user. The components don't change. Add `try/catch`/loading
states where today's calls are synchronous. Order to wire up:
**auth → profile → documents (+storage) → applications/scheduling (CRM) →
messages → payments/plan.**

---

## 5. Merging into homely-website

1. Fold the account tree in as a route group under the site's layout, e.g.
   `app/(account)/account/...`; **drop** this repo's `app/layout.jsx`,
   `app/page.jsx` and the standalone `app/login` (rewire login to the site's auth).
2. Move the reset rules out of the shared `globals.css` (or scope them under a
   wrapper) so they don't leak site-wide.
3. Replace `lib/theme.js` with the website's tokens (names map 1:1) and drop the
   duplicate Poppins loader.
4. Point the site's **Log in** button at the account entry; add auth middleware so
   `/account/*` requires a signed-in session.
5. Reuse the site's real homes + blog; move `public/homes/*` only if still needed.
6. Swap each seam in §4 for the real source, keeping signatures.

## 5b. Admin / back-office (mock)

`/admin` is a **mock staff view** that drives the same records the account reads:
a customer list, and a per-customer page to **set the journey stage** (with
enforced preconditions — e.g. can't set *moved-in* without an assigned property +
move-in date), **assign a property**, set the **plan**, and **review documents**.
One customer ("Jane", flagged *live*) is wired to the demo account, so changing
her stage in `/admin` changes what the customer account shows. On wire-up this
becomes the real custom admin: **role-gated**, reading/writing the DB (§4), with
an audit trail. Data seam: `lib/data/admin.js`; stage rules: `lib/data/lifecycle.js`.

> The mock `/admin` is NOT auth-gated — add staff-role auth before it's real.

## 6. Demo limitations to remember

No real auth; data is per-device `localStorage`; document uploads and the
CRM/scheduler are simulated; the affordability take-home figure uses an indicative
2025 Irish tax model (`PAYE_2025` in `affordability.js`, refresh each Budget); the
consent/"sign & submit" is local only and needs a real audit trail + legal review.
