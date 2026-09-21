> **Superseded (2026-09-21).** We chose to deploy this app standalone at
> `account.ownhomely.com` and integrate via links + the shared Supabase DB
> instead of merging into Andrew's repo. See **`SUBDOMAIN-SETUP.md`**. Kept for
> history in case a full in-repo merge is revisited later.

# Merging the customer account into the Homely website

Goal: fold this app into Andrew's website repo (the one serving **ownhomely.com**)
so it's **one codebase, one deploy**, and the existing **"Log in"** button opens
the account at `ownhomely.com/account`. Managed by Andrew's team thereafter.

Why this is low-risk: both are **Next.js App Router**; this account uses
**inline styles only** (no Tailwind/CSS modules), so there are **no stylesheet
conflicts** to reconcile — the account's look is self-contained in `lib/theme.js`.

---

## 0. Confirm in the website repo before starting

| Check | Why | If different |
|---|---|---|
| Next.js **App Router**, v14+ (ideally 15) | Routes drop in as-is | Pages Router → routes need porting |
| React version | Account is built for **React 19** | If React 18, smoke-test the account screens; likely fine but verify |
| `@/*` path alias (jsconfig/tsconfig) → repo root | Account imports use `@/lib`, `@/components` | Point the alias at root, or adjust imports |
| JS allowed (TS repos: `allowJs`) | Account is `.js/.jsx` | Next enables JS by default; ensure `tsconfig` doesn't block it |
| Existing `middleware.js`? | We merge session + route gating | Combine matchers (see step 4) |
| Poppins already loaded? | Account type = Poppins | Reuse the site's font; don't double-load |
| Component/lib name clashes (`Logo`, `Modal`, `HomeCard`, `theme`) | Avoid overwrites | Namespace account files under `components/account/*`, `lib/account/*` |

---

## 1. Files that move (from this repo → website repo)

```
app/account/**          → app/account/**          (the whole logged-in area)
app/login/**            → app/login/**            (sign in / create account)
app/admin/**            → app/admin/**            (back-office, staff-gated)
lib/**                  → lib/**                  (all facades + lib/data + lib/supabase + theme.js)
components/**           → components/**            (AccountShell, ui/kit, brand/Logo, etc.)
public/homes/**         → public/homes/**          (listing photos; see step 5 note)
middleware.js           → merge into the site's middleware (step 4)
```

**Do NOT copy** `app/layout.jsx` or `app/page.jsx` — the website's own root
layout + homepage win. (The account's root layout only set the tab title, Poppins
and a redirect to `/account`; the site already handles the shell.)

**Deps to add** to the website `package.json`:
`@supabase/ssr`, `@supabase/supabase-js` — then `npm install`.

Handle name clashes by putting account files under a subfolder
(`components/account/*`, `lib/account/*`) and updating the `@/…` imports. If the
website has no clashing names, copy at the same paths and skip this.

---

## 2. Fonts

The account references Poppins via `lib/theme.js`. If the website already loads
Poppins (`next/font`), do nothing — the family resolves. If not, add Poppins once
in the site's root layout. Never load it twice.

---

## 3. Turn off demo scaffolding for production

Set `export const DEMO_MODE = false;` in `lib/demo.js`. That strips the "not
wired to real auth" captions and the admin "DEMO · staff view" badge. (The demo
stage switcher is already gone from the account.)

---

## 4. Middleware (session + route gating)

The account ships `middleware.js` that refreshes the Supabase session and gates
`/account` (signed-in) and `/admin` (staff role).

- **Website has no middleware** → copy this file as-is.
- **Website already has middleware** → call `updateSession(request)` (from
  `@/lib/supabase/middleware`) inside it, and merge the `matcher` to include
  `/account/:path*`, `/admin/:path*`, `/login`.

---

## 5. Backend: Supabase + env

The account is already wired to Supabase behind a flag. On the website's Vercel
project:

1. **Env vars** (Project → Settings → Environment Variables), then redeploy:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_USE_SUPABASE=1`
   - `SUPABASE_SERVICE_ROLE_KEY` (secret; server routes/seed only)
2. **Supabase Auth → URL Configuration**: add `https://ownhomely.com` to *Site
   URL* + *Redirect URLs* (plus the Vercel preview domain and
   `http://localhost:3000` for local dev).
3. **Migrations**: run `supabase/migrations/0001–0004` on the project if not
   already (see `supabase/README.md`), and seed homes:
   `node --env-file=.env.local scripts/seed-homes.mjs`.
4. **Listing photos**: the seed uses root-relative paths like
   `/homes/riverside-manor.jpg`, so copying `public/homes/**` makes them resolve.
   (Alternatively, re-host them in the public `homes-media` bucket and update the
   rows — a later cleanup.)

---

## 6. Wire the entry point

Change the website's **"Log in"** button (currently a placeholder with no href)
to link to the account:

```jsx
import Link from "next/link";
<Link href="/account">Log in</Link>
```

`/account` is gated by middleware → unauthenticated visitors are sent to
`/login`, signed-in ones land in their account.

---

## 7. Test locally

```bash
npm install
npm run dev
```
- `/` — homepage, "Log in" button present
- `/login` — sign up / sign in (real Supabase)
- `/account` — gated; loads the signed-in area
- `/admin` — staff-role only (grant yourself staff per `supabase/README.md`)
- `npm run build` — must be clean

---

## 8. Ship

1. PR into the website's `main`; review the Vercel **preview** deploy.
2. Verify `/login`, `/account`, `/admin` and the Log in button on the preview URL.
3. Merge → production deploy to `ownhomely.com`.

---

## 9. Post-merge follow-ups (not blockers for go-live)

- **Unify listings**: point the marketing `/homes` pages at the same Supabase
  `homes` table so there's one source of truth (kills drift). The read facade is
  `lib/homes.js` (`getHomes`/`getHome`).
- **Admin location**: `/admin` currently rides along in the same app behind the
  staff gate. Fine for now; consider a separate deploy later if desired.
- **Remaining seams**: messages, saved/applications/viewings, and
  payments/journey/progress are still on the localStorage stub — swap them to
  Supabase as the next build phase (they work in the meantime).

## Rollback

It's a normal PR — revert the merge commit and redeploy. The Supabase project is
untouched by a revert.
