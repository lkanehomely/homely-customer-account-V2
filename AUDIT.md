# Homely account — audit & website-readiness plan

Goal: go through every section with a fine-tooth comb and get the account ready
to merge into the Homely website (`homely-website`). Status legend: ⬜ to do ·
🟡 in progress · ✅ done.

## How we audit each section (dimensions)

1. **Functionality** — every control works; state persists where it should; no dead ends.
2. **Data & seams** — reads/writes go through a `lib/data/*` seam marked `── BACKEND SEAM ──`; nothing hard-codes what should be dynamic.
3. **Brand & visual consistency** — forest/coral/cream tokens, Poppins, shared kit; matches homely-website.
4. **Responsive** — works at mobile (≤560), tablet, desktop; no overflow; bottom-nav on mobile.
5. **Accessibility** — labels on inputs, focus states, alt text, colour contrast, keyboard paths.
6. **Copy & tone** — warm, second-person, hopeful; Irish spelling; consistent terms.
7. **Build/perf** — production build clean; images sized; no console errors.
8. **Integration-readiness** — clean seam to swap in real auth/CRM/data on merge.

## Section checklist

| Section | Route | Functionality | Responsive | A11y | Notes |
|---------|-------|:---:|:---:|:---:|-------|
| Login | `/login` | ⬜ | ⬜ | ⬜ | Stub auth |
| Shell / nav | — | ⬜ | ⬜ | ⬜ | Sidebar + mobile bottom-nav; message badge |
| Overview | `/account` | ⬜ | ⬜ | ⬜ | Hero, milestones, stats, activity |
| My journey | `/account/journey` | ⬜ | ⬜ | ⬜ | Timeline, celebration, streak |
| Documents | `/account/documents` | ⬜ | ⬜ | ⬜ | Checklist, gate source, details card |
| Available homes | `/account/homes` | ⬜ | ⬜ | ⬜ | Filters, cards |
| Home detail | `/account/homes/[id]` | ⬜ | ⬜ | ⬜ | Gallery, types, apply gate |
| Affordability | `/account/calculator` | ⬜ | ⬜ | ⬜ | Income, mortgage, budget, homes |
| My Saved Homes | `/account/saved` | ⬜ | ⬜ | ⬜ | Applications, viewings, saved |
| Payments | `/account/payments` | ⬜ | ⬜ | ⬜ | Tracker, figures, ledger |
| Messages | `/account/messages` | ⬜ | ⬜ | ⬜ | Thread, composer, replies |
| Account | `/account/account` | ⬜ | ⬜ | ⬜ | Profile, security, prefs, privacy |

## Backend seams to wire on merge (`lib/data/`)

- `auth.js` — real authentication (session, sign in/out). Gates the whole area.
- `profile.js` — the shared customer record (contact details ↔ application/CRM).
- `documents.js` — real upload/storage + reviewer statuses; `documentsComplete()` gates Apply.
- `homes.js` — real listings/detail (CMS/DB) instead of static + local photos.
- `affordability.js` — confirm the rent-to-own + take-home model against finance; `PAYE_2025` refreshed each Budget.
- `payments.js` — real ledger/schedule/summary.
- `scheduling.js` — `requestViewing()` → meeting scheduler (HubSpot today, CRM-agnostic).
- `applications.js` — `applyForHome()` → create/update the development-board record + notify the team.
- `messages.js` — real inbox; deliver to the advisor via CRM.
- `savedHomes.js`, `celebrations.js`, `progress.js`, `blog.js` — per-user state / content sources.

## Merging into homely-website

1. Move `app/account/*` + `app/login` into the site's `app/`; point the site's **Log in** button at `/login`.
2. Replace `lib/theme.js` with the site's tokens (names map 1:1) and drop the duplicate Poppins loader.
3. Reuse the site's real `/homes` data and `/blog` instead of the local copies; move `public/homes/*` if still needed.
4. Swap each seam above for the real source; keep the function signatures.
5. Add auth middleware so `/account/*` requires a signed-in session server-side.

## Findings log

**Live QA (Opus, 2026-09-07)**
- ✅ Production build clean — all 15 routes, no type/lint/Suspense errors.
- ✅ Mobile (375px): sidebar → bottom-nav, hero/cards/grids collapse correctly; no horizontal overflow on Overview, Affordability, Payments.
- 🟡 Low — Affordability income sliders: long label ("Combined household income today") collides with the value at ≤~420px. Fix: `gap`/`min-width` on the label or allow it to wrap above the value.
- 🟡 Low — Mobile bottom-nav label shows the first word only, so "My journey" renders as "My" (ambiguous). Fix: give each nav item an explicit short label.
- ℹ️ Note: `npm run build` while `next dev` is running corrupts the dev server's `.next` ("Cannot find module './290.js'"); restart dev after a build. Not an app bug.

**Code review (subagent) — actioned 2026-09-07**

Fixed:
- ✅ [High] Mobile nav gap — added short labels + a "More" bottom-sheet listing all 10 sections; every section now reachable on a phone.
- ✅ [Med] `Button` internal `href` now uses `next/link` (no full reload/auth flash). Layout persists across nav, so the shell refreshes name + unread on route change.
- ✅ [Med] Muted caption contrast — darkened token to `#676A61` (AA ≥4.5:1).
- ✅ [Med] Sidebar/header unread badge now derives from `getUnread()` and clears once Messages is opened (`markRead()`).
- ✅ [Med] Dead "Join waitlist" controls (home detail + card) now wire to a `joinWaitlist` seam with confirmed state; sold/reserved show explanatory text.
- ✅ [Med] A11y names added: calculator range sliders, message composer, account toggles, homes availability select. Modal: `aria-labelledby`, initial focus + restore, body scroll-lock.
- ✅ [Med] Consolidated `TERM_MONTHS` to one source (`journey.js`); aligned the streak/record numbers to 19 months.
- ✅ [Med] Typing indicator now uses a proper `hm-typing` keyframe (was the box-shadow pulse).
- ✅ [Low] Persona address aligned (profile → 12 Ballivor Green); applied-status label reads stored status; "bedrooms" wording; Overview activity divider uses `arr.length`; Documents dead code removed + consents init from `CONSENTS`; localStorage writes guarded (auth, savedHomes, celebrations); `getSavedIds` single read; Account `Row` `<style>` hoisted to globals.

Deferred to merge (documented above): root layout / global-CSS scoping / `/` + `/login` route collisions (inherent to the standalone; handled by the route-group fold-in), and a full modal focus-trap.

**Post-fix build:** ✅ clean. **Mobile:** ✅ verified More-sheet + labels.
