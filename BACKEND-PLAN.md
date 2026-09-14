# Homely Account — Backend & Go-Live Plan

Turning the prototype into a real, per-user account and merging it into the
Homely marketing site. Companion to `HANDOVER.md` (what exists) and `AUDIT.md`
(known issues). This doc is the *plan to make it real*.

Status: **plan agreed, not yet started.** Reviewed 2026-09-14.

---

## Decisions locked

1. **Fresh backend.** homely-website is a static marketing site — no auth/DB to
   reuse. We stand up our own backend for the account area.
2. **Stack: Supabase.** Postgres + Auth + object Storage + Row-Level Security in
   one platform, deploys alongside Vercel.
3. **Source of truth is split:**
   - **HubSpot** stays authoritative for the **contact** and the
     **application/deal** (sales already runs there).
   - **The app-DB** owns **account state**: documents, saved/viewed homes,
     viewings, messages, journey stage, payments.
   - The two sync at defined points (below).
4. **Journey UX: keep two lenses, relabel them.** Overview = *"what to expect"*
   (the path timeline). My journey = *"where you are"* (the admin lifecycle).
   They stay distinct on purpose; we make the labels say so.

---

## Why this is tractable

The prototype has **zero localStorage leaks** — every backend touchpoint is
already isolated in `lib/data/*`, one integration point per concern. Going real
is *"swap the insides of ~15 files and make them async,"* keeping the exported
function signatures so the screens barely change. The blockers are not bugs;
they are all one thing: **the app assumes exactly one hard-coded user (Jane).**

---

## Architecture

```
Next.js (this repo)
  ├─ Supabase Auth        → sessions, roles (customer | staff)
  ├─ Supabase Postgres    → account state (RLS-scoped to the user)
  ├─ Supabase Storage     → uploaded documents (per-user bucket paths)
  └─ app/api/hubspot/*     → serverless sync to/from HubSpot (private-app token)
```

- **Auth:** Supabase Auth (email/password + magic link, email verification).
  Session via `@supabase/ssr`. **Server-side** gate in `middleware.ts` for
  `/account/*`; **role** gate for `/admin/*`. (Today's client-side redirect in
  `AccountShell` is trivially bypassable — replace it.)
- **Data access:** replace `lib/data/*` internals with Supabase queries scoped
  by `auth.uid()`. Keep the same export names; make them `async`. The pages
  already read through these functions, so this contains the blast radius.
- **HubSpot at runtime** goes through our own route handlers with a private-app
  token — the HubSpot MCP is for *our* tooling, not the app's runtime.

---

## Data model (Postgres)

Derived from the entity sketch in the audit. `profile_id` = the Supabase auth
user id throughout.

| Table | Key columns | Notes |
|---|---|---|
| `profiles` (1:1 auth.users) | first/last name, email, phone, dob, address_*, co_applicant jsonb, `home_preference` enum, comms jsonb, channels jsonb, member_since, **hubspot_contact_id** | The record admin + account share. Prefill from HubSpot on first login. |
| `customer_lifecycle` | `stage` enum (preparing→approved→moved-in→purchased), assigned_home_id, move_in_date, updated_by, updated_at | **Admin writes, account reads.** `capabilities(stage)` stays as-is (pure). |
| `plans` | profile_id, rent, term_months, est_value, start_date, option_to_buy_date | The agreement once approved. Replaces `journey.js` constants. |
| `homes` (+ `home_types` child) | slug, name, town, county, type, beds, baths, size_sqm, ber, monthly, price, setup_fee, term, status enum, remaining, available_from, tone, photo, gallery jsonb, features jsonb, blurb | Listings. See "homes source" open item — may become shared/CMS. |
| `documents` | profile_id, item_id, status enum (needed/uploading/review/accepted/rejected), storage_path, reviewed_by, reviewed_at, rejection_reason | Checklist *config* stays in code; *status + files* go here + Storage. |
| `applications` | profile_id, home_id (nullable for own-home), status enum, applicant jsonb, **hubspot_deal_id** | `applyForHome()` is already the single CRM integration point. |
| `saved_homes` | profile_id, home_id, created_at | Heart. |
| `viewed_homes` | profile_id, home_id, last_viewed, viewing_booked_at | |
| `viewings` | profile_id, home_id, requested_for, status, hubspot_meeting_id | `requestViewing()` → HubSpot meeting. |
| `waitlist` | profile_id, created_at, notes | Choose-your-own path. |
| `messages` | profile_id, sender enum(advisor/customer), advisor_id, body, created_at, read_at | Delete the demo `autoReplyFor`. Per-customer advisor assignment. |
| `payments` | profile_id, due_date, amount, kind(rent/option), status enum, paid_at | Replaces the module-level singleton ledger in `payments.js`. |
| `celebrations` | profile_id, milestone_id, seen_at | Achievements are **derived** from stage+payments, not stored. |

**RLS:** every customer table gets `USING (profile_id = auth.uid())` for
select/update; a `staff` role policy grants back-office read/write. Storage
bucket `documents/<profile_id>/…` — owner + staff read, owner write.

**Relationships:** `auth.users` 1—1 `profiles` 1—1 `customer_lifecycle`;
customer 1—* {applications, saved/viewed_homes, viewings, messages, payments,
documents, celebrations}; customer *—1 assigned home; `applications`/`saved_homes`
are customer×home joins.

---

## HubSpot sync (the split, concretely)

- **Signup / first login:** look up HubSpot contact by email; if found (came via
  the site form), **prefill** the profile and store `hubspot_contact_id`. If
  not, create the contact.
- **Apply for a home (`applyForHome`):** create/update a HubSpot **deal**, store
  `hubspot_deal_id`.
- **Admin advances stage:** write our DB (authoritative for the account view)
  **and** patch the HubSpot deal stage so sales sees the same milestone.
- **Book a viewing:** create a HubSpot meeting/activity.
- Implemented as `app/api/hubspot/*` route handlers, private-app token in env.

---

## Admin / back-office

Recommend **keeping `/admin` in this app** for now, behind a strong server-side
**staff role gate**, not linked from public nav — it shares the DB and types, so
the "one record, two auth scopes" model is natural. The current `live`-flag hack
in `admin.js` disappears: staff simply query the same tables as the customer,
role-gated. Revisit splitting into a separate app later if access control needs
it.

---

## Work plan (order matters)

### Stage A — Foundations (no visible UI change)
1. Stand up Supabase project; create schema + RLS; seed `homes`.
2. Add `@supabase/ssr`, env vars, server/client helpers, `middleware`.
3. Real auth: replace `auth.js`; wire login + signup + email verification;
   server-side gate for `/account/*` and role gate for `/admin/*`.

### Stage B — Per-user data (swap seam internals, keep signatures, go async)
4. `profile.js` → `profiles` (+ HubSpot prefill).
5. `documents.js` → `documents` table + Storage uploads + reviewer fields.
6. `savedHomes` / `applications` / `scheduling` → tables; `applyForHome` →
   HubSpot deal.
7. `messages.js` → `messages` table (delete `autoReplyFor`); advisor assignment.
8. Lifecycle `stage` → `customer_lifecycle` (admin writes, account reads).
9. `payments.js` / `journey.js` / `progress.js` → per-user async reads (remove
   Jane constants + module-level singletons). *Deepest change.*
10. `admin.js` → real staff queries over the same tables; delete the `live` hack.

### Stage C — Cleanup
11. Remove demo scaffolding: stage switcher bar, all "Demo —" captions,
    `seedIfEmpty`, every Jane `DEFAULT`/`SAMPLE`.
12. De-hardcode `blog.js` site URL; unify the homes source (kill duplication);
    move raw `<img>` to `next/image`.
13. Relabel the two journey lenses so they read as complementary.

### Stage D — Merge into homely-website
14. Fold `app/account/*` + `app/login` in as a route group; share theme tokens +
    homes source; drop the account-specific root `layout.jsx`/`page.jsx`; point
    the site's "Log in" button at `/account`; finalise where `/admin` lives.

Suggested sequencing: build A+B behind a feature flag while the site continues
independently, then run C+D as the merge sprint.

---

## Open items for the team

- **HubSpot pipeline:** which deal pipeline + stages do we map the 4 lifecycle
  stages onto? Who owns the private-app token?
- **Homes source:** HubSpot, a CMS, or stay in-repo JSON short-term? Decides how
  `homes.js` is swapped and how we de-duplicate with the site.
- **Advisor assignment:** how is an advisor assigned to a customer?
- **Document review:** who reviews, what SLA, any statuses beyond accept/reject?
