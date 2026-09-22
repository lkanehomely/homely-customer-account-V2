# Supabase setup

Everything here is **inert until you configure a project and flip the flag** —
the prototype keeps running on its localStorage stub in the meantime.

> **Status (2026-09-21): LIVE.** Connected to a Supabase project, migrations
> `0001`–`0007` applied, the 7 listings seeded, and `NEXT_PUBLIC_USE_SUPABASE=1`
> in `.env.local`. Staff back-office verified end to end (auth gate, customer
> list, property create/edit through RLS). New migrations since Stage A:
> `0007_applications_unique.sql` (one application per customer×home). The homes
> seed can also be applied as SQL — see `supabase/seed-homes.sql` /
> `supabase/apply-catchup-and-seed.sql` — when the service-role key isn't handy
> for the Node seed script.
>
> **Staff granted** (`role = 'staff'`): `lucas@`, `andrew@`, `richie@`,
> `jennie@ownhomely.com`. Grant/verify SQL: `supabase/grant-staff.sql`.

## What's scaffolded

| File | Purpose |
|---|---|
| `supabase/migrations/0001_init.sql` | Full schema: tables, enums, RLS policies, `documents` storage bucket. Mirrors the `lib/data/*` seams. |
| `supabase/migrations/0002_homes_public.sql` | Public read on listings + public `homes-media` photo bucket. |
| `supabase/migrations/0003_homes_shape.sql` | Aligns homes columns with the real listing shape (string beds/term/remaining, `sold` status). |
| `supabase/migrations/0004_profile_income.sql` | Adds `profiles.income` (shown in the back-office). |
| `supabase/migrations/0005_waitlist_per_home.sql` | Makes the waitlist per-home (PK becomes profile_id + home_id). |
| `supabase/migrations/0006_assigned_property_label.sql` | Lets a customer be matched to an off-catalogue home they chose (free label). |
| `supabase/migrations/0007_applications_unique.sql` | Unique `(profile_id, home_id)` on applications so `applyForHome` upserts (no duplicate applications). |
| `supabase/migrations/0008_profile_role.sql` | Adds `profiles.role` mirrored from the auth role (signup + on change), so the back-office customer list excludes staff. |
| `scripts/seed-homes.mjs` | Loads the 7 prototype listings into `homes`/`home_types`. |
| `.env.local.example` | The env vars to fill in. |
| `lib/supabase/env.js` | `SUPABASE_ENABLED` flag + env accessors. |
| `lib/supabase/client.js` | Browser client (client components). |
| `lib/supabase/server.js` | Server client + `getServerUser()` (server components / route handlers). |
| `lib/supabase/middleware.js` | Session refresh + route protection (no-op until enabled). |
| `lib/supabase/auth.js` | Real sign-in / sign-up / magic-link / sign-out (replaces `lib/data/auth.js`). |
| `middleware.js` (root) | Runs the session/route guard on `/account`, `/admin`, `/login`. |

## One-time setup

1. **Create a project** at [supabase.com](https://supabase.com) (region: EU/Ireland).
2. **Run the migrations in order** — SQL Editor → paste and Run each of
   `0001_init.sql`, `0002_homes_public.sql`, `0003_homes_shape.sql`,
   `0004_profile_income.sql`, `0005_waitlist_per_home.sql`,
   `0006_assigned_property_label.sql`. (Or `supabase link` + `supabase db push`.)
3. **Fill env** — copy `.env.local.example` → `.env.local`, paste the Project
   URL + anon key + service-role key (Settings → API).
4. **Seed homes** — load the 7 listings into `homes`/`home_types`:
   ```bash
   node --env-file=.env.local scripts/seed-homes.mjs
   ```
5. **Make a staff user** — create a user (Auth → Users), then set their role:
   in SQL Editor,
   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role":"staff"}'
   where email = 'you@homely.ie';
   ```
   This is what `is_staff()` and the `/admin` gate check.
6. **Switch on** — set `NEXT_PUBLIC_USE_SUPABASE=1` in `.env.local`, restart
   `npm run dev`. The middleware now enforces auth; Stage B swaps each
   `lib/data/*` seam to read/write these tables.

## Managing staff access

Staff are just auth users with `app_metadata.role = 'staff'` — that one claim is
what `is_staff()` and the `/admin` gate check. To add someone:

1. Make sure they have an account: **Authentication → Users → Add user** (tick
   *Auto Confirm*) or **Invite** to email a set-password link. You can't flag a
   user who doesn't exist yet.
2. Grant the role (one or many emails; safe to re-run, merges the claim in):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"staff"}'::jsonb
   where email in ('you@homely.ie', 'andrew@ownhomely.com', 'richie@ownhomely.com');
   ```
3. Verify:
   ```sql
   select email, raw_app_meta_data ->> 'role' as role
   from auth.users
   where raw_app_meta_data ->> 'role' = 'staff';
   ```

To **revoke** staff, drop the claim:
```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data - 'role'
where email = 'former.staff@ownhomely.com';
```

The change takes effect on the user's next sign-in / token refresh. Staff get
full back-office access (every customer's records, documents, messages, and
journey-stage control) — there is no partial staff scope.

## Notes

- **RLS everywhere.** Customers see only their own rows (`profile_id = auth.uid()`);
  staff (`app_metadata.role = 'staff'`) see all. This is the real version of the
  faked `live` flag in `admin.js`.
- **Admin-owned fields.** `customer_lifecycle` (stage) and `payments` are
  writable by staff only — the account reads them. Matches the lifecycle model.
- **Storage.** Documents go to `documents/<profile_id>/<item>` in a private
  bucket; owners and staff only.
- **Service-role key** bypasses RLS — use it only in server route handlers
  (admin writes, HubSpot sync), never in the browser.

## Partner portal (investor / development partners)

The partner portal (`/partner`) reads live Supabase end-to-end via
`lib/partners.js` + `lib/partnersAdmin.js`. It falls back to the sample
portfolio (`lib/data/partners.js`) only when a partner has no assigned
developments yet, so onboarding never shows an empty shell.

**To take it live** (SQL Editor, in order):

1. **Schema** — run `supabase/migrations/0009_partners.sql` (partners,
   partner_properties, partner_milestones, partner_payments, partner_documents,
   RLS, and the `partner` role on `profiles`).
2. **Seed a portfolio** — run `supabase/seed-partners.sql` (Clorte Capital +
   3 developments mapped to the real homes `clos-na-croise`, `the-bailey`,
   `hazel-mews`, with milestones, payments, documents). Idempotent.
3. **Create the partner login** — Admin → Partners → *Add partner* (emails a
   magic link and seeds the `partners` row), or Auth → Users → Add user.
4. **Grant the role** — run `supabase/grant-partner.sql` (edit the email list).
   It sets `app_metadata.role = 'partner'` and links `partners.auth_user_id` by
   email. Takes effect on next sign-in.

**Assignments.** Staff assign a partner (with capital terms) and an applicant to
a development from the property editor (Admin → Properties → *Programme
assignment*). Assigning an applicant writes their lifecycle **and** a name/stage
snapshot onto `partner_properties` — partners see who's assigned and their stage
but **never** read the applicant's `profiles`/`customer_lifecycle` rows.
