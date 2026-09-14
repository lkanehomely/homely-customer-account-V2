# Supabase setup (Stage A)

Everything here is **inert until you configure a project and flip the flag** —
the prototype keeps running on its localStorage stub in the meantime.

## What's scaffolded

| File | Purpose |
|---|---|
| `supabase/migrations/0001_init.sql` | Full schema: tables, enums, RLS policies, `documents` storage bucket. Mirrors the `lib/data/*` seams. |
| `.env.local.example` | The env vars to fill in. |
| `lib/supabase/env.js` | `SUPABASE_ENABLED` flag + env accessors. |
| `lib/supabase/client.js` | Browser client (client components). |
| `lib/supabase/server.js` | Server client + `getServerUser()` (server components / route handlers). |
| `lib/supabase/middleware.js` | Session refresh + route protection (no-op until enabled). |
| `lib/supabase/auth.js` | Real sign-in / sign-up / magic-link / sign-out (replaces `lib/data/auth.js`). |
| `middleware.js` (root) | Runs the session/route guard on `/account`, `/admin`, `/login`. |

## One-time setup

1. **Create a project** at [supabase.com](https://supabase.com) (region: EU/Ireland).
2. **Run the migration** — SQL Editor → paste `supabase/migrations/0001_init.sql`
   → Run. (Or `supabase link` + `supabase db push` with the CLI.)
3. **Fill env** — copy `.env.local.example` → `.env.local`, paste the Project
   URL + anon key + service-role key (Settings → API).
4. **Seed homes** — load the 7 listings from `lib/data/homes.js` into the `homes`
   / `home_types` tables (a seed script comes in Stage B).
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
