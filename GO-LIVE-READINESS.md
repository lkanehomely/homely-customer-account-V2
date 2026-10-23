# Homely Accounts — Go-Live Readiness Review

**Scope:** Customer account, Staff admin / back-office, and Partner (investor) portal — all three live in this one app (`homely-account`), deployed standalone at `account.ownhomely.com`, sharing one Supabase project with the marketing site.
**Prepared:** 23 October 2026 · for launch alongside the new Homely website.
**Verdict:** **Not go-live ready yet** — the architecture is genuinely strong, but there is one systemic defect (demo/sample data showing to real users) plus a short list of config, provisioning and legal items that must close first. None are deep rebuilds; most are a day or two of focused work plus a launch checklist.

---

## What's already solid (no action needed)

- **Real backend, not the old prototype.** `DEMO_MODE=false`; the app runs on real Supabase auth and data (`NEXT_PUBLIC_USE_SUPABASE=1`).
- **Auth & route gating are server-enforced.** Middleware gates `/account`, `/partner`, `/admin` by role (`app_metadata.role`) on every request — signed-out → `/login`, customer → `/account`, partner ↔ staff for `/partner`, staff-only for `/admin`.
- **Data isolation (RLS) is well-designed.** Every customer and partner table has row-level security scoped to the owner (`profile_id = auth.uid()` / `my_partner_ids()`), with a clean staff override (`is_staff()`). The earlier `partner_members` RLS-recursion 500 was correctly fixed (migration 0024). On the happy path, no customer or partner can read another's data.
- **Code is clean.** No leftover `console.log` (one legitimate `console.warn`), no lorem/"coming soon"/TODO copy shown to users. Destructive admin actions are confirmation-gated.
- **Brand Book reskin is already live** in production, and the pre-move-in customer screens (Homes, Home detail, Documents upload, Saved, Account, Calculator) are properly wired to real data with real empty/loading states.

---

> **Update — 23 Oct 2026:** Blocker group **A (A1–A4) is now fixed** in the working branch (`design/brand-book-oct-2026`): the demo fallbacks were removed so real users get real/empty states, never a persona. New facades `lib/journey.js`, `lib/payments.js`, `lib/progress.js` back the customer Overview/Journey/Payments from real tables; the Payments gate now reads the real lifecycle; the partner and admin contexts no longer fall back to demo on error/empty. `npm run build` passes; login + route gating smoke-tested. **Not yet merged to `main`/production.** Blockers B and C, and the must-confirm checklist, remain open.

## BLOCKERS — must fix before launch

### A. Demo/sample data leaks to real users (the systemic one) — ✅ FIXED (not yet deployed)

The app was built prototype-first, and several screens still fall back to hardcoded sample personas/financials **even now that the backend is live**. This is the single biggest risk — in two places it is a confidentiality breach, not just a cosmetic bug. The root cause is a repeated "on any problem, show demo data" pattern that needs to be inverted: real users must fall to an **empty/error state**, never to demo.

| # | Portal | What a real user sees | Where |
|---|--------|----------------------|-------|
| **A1** | Customer | Any customer the team advances to **approved/moved-in** sees "Jane Nolan", home "12 Ballivor Green, Co. Meath", €1,450/mo, 19 fake payments, fake value growth and achievements. Overview/Journey/Payments import raw stubs — there is **no real data facade** for these three screens. | `lib/data/journey.js`, `lib/data/payments.js`, `lib/data/progress.js`; consumed by `app/account/page.jsx`, `app/account/journey/page.jsx`, `app/account/payments/page.jsx`, `components/PreMoveInOverview.jsx` |
| **A2** | Customer | The **Payments** page gates on the *stub* lifecycle, which defaults to `"moved-in"` — so even a brand-new user who opens `/account/payments` unlocks the fake ledger (while the sidebar correctly shows it locked). | `app/account/payments/page.jsx:8` imports from `@/lib/data/lifecycle` (stub) instead of `@/lib/lifecycle` (real); `lib/data/lifecycle.js:72 DEFAULT_STAGE="moved-in"` |
| **A3** | Partner | A logged-in partner sees **Acme Capital's** full confidential portfolio (€1M+, named occupiers, documents, payment schedule) on *any* backend error or auth blip, because the whole fetch falls back to the demo context. | `lib/partners.js:94` (`if (!user) return demoContext()`) and `lib/partners.js:148` (`catch { return demoContext() }`) |
| **A4** | Admin | `/admin/partners` shows **fabricated partner records** (Acme Capital, The Bailey, etc. with invented €-values that the summary tiles then sum) whenever the partners table is empty or a query is RLS-blocked. | `lib/partnersAdmin.js:36` and `:68` (`return demoPartners()` on empty/error) |

**Fix for all four:** when `SUPABASE_ENABLED` is true, return real results (including a true empty state) and never fall back to demo for non-staff users. For A1, either add `lib/journey.js` / `lib/payments.js` / `lib/progress.js` facades that branch on the flag (mirroring the other `lib/*` facades), or hide those screens until wired. For A2, change the one import to `@/lib/lifecycle`.

> **Update — 23 Oct 2026:** B1 and B3 are **fixed in code** (two new migrations, not yet applied to the live DB); B2 is a **Vercel env-var action** for whoever owns the project. See each item below.

### B. Partner provisioning is incomplete (partners can't actually get in)

- **B1 — ✅ FIXED (apply migration).** `0028_partner_role_autogrant.sql` grants `role='partner'` automatically: a trigger sets it whenever a user is linked as a primary partner or an active `partner_member`, the first-sign-in trigger now also links primary partners by email, and it backfills everyone already linked (staff are never downgraded). The admin UI no longer tells staff to run SQL. **Action:** apply the migration to the live Supabase project. `grant-partner.sql` is now marked superseded.
- **B2 — Vercel env-var action (not code).** `POST /api/partner-member-invite` needs `SUPABASE_SERVICE_ROLE_KEY`; without it it returns 500 and the invitee never gets a magic link (`route.js:23-25`). The route already fails clearly. **Action:** set `SUPABASE_SERVICE_ROLE_KEY` in Vercel (Production + Preview) — `SUBDOMAIN-SETUP.md` has been corrected (it previously said "leave unset"). *(Partner/customer OTP sign-in does not need it — only team-member invites do.)*
- **B3 — ✅ FIXED (apply migration).** `0029_partner_docs_member_read.sql` widens the `partner-docs` storage read policy from primary-owner-only to `my_partner_ids()`, matching the table RLS, so invited accountants/solicitors can download. **Action:** apply the migration to the live Supabase project.

### C. Legal pages — ✅ FIXED (not yet deployed)

`/privacy` and `/terms` previously rendered a visible **"Scaffold — working first draft"** banner and six **`[TBC]`** markers. As of 23 Oct 2026 (content signed off): both scaffold banners removed, the company number filled in (**724457**), the CRM processor corrected to **HubSpot**, and the processor/international-transfer/retention/liability notes cleared (wording confirmed final). Build passes. Not yet merged to `main`/production.

---

## MUST-CONFIRM before launch (config / data / deploy — mostly not code)

- [ ] **Env vars in every production runtime** — all four (`NEXT_PUBLIC_SUPABASE_URL`, `_ANON_KEY`, `NEXT_PUBLIC_USE_SUPABASE=1`, `SUPABASE_SERVICE_ROLE_KEY`). ⚠️ If `NEXT_PUBLIC_USE_SUPABASE` is missing anywhere (incl. the edge/middleware runtime), the whole app silently drops to demo mode **and the route gate turns off**.
- [ ] **All migrations 0001–0027 applied to the production DB**, with staff-write and storage-bucket RLS live. Several admin writes depend on this and will silently 500 at the DB otherwise.
- [ ] **Demo-data hygiene on the live DB** — run `supabase/cleanup-demo-data.sql` (removes Ashford/Tamzin test partners); **do not** run `seed-test-partners.sql` on live. Decide whether the retained demo records (Acme Capital partner + demo customer "Sarah Ryan") should exist at *public* launch — staff will see them in `/admin`.
- [ ] **Willowtide Ltd (the real first partner, migration 0020)** — populate its NULL rent/option/value figures (otherwise it renders an all-zero portfolio), link its `auth_user_id`, and grant `role='partner'` **before** inviting Andrew.
- [ ] **Branch/deploy** — production (`origin/main`) is one commit behind the working branch (the Clorte→Acme demo rename). Merge `design/brand-book-oct-2026` → `main` and confirm Vercel's production branch so the intended build ships.
- [ ] **Website integration** — add `account.ownhomely.com` domain + DNS CNAME; set Supabase Auth **Site URL / Redirect URLs** to the subdomain (or confirm/magic-link emails break); repoint the site's "Log in" button; wire the website `/homes` to read Supabase.

---

## SHOULD-FIX (fix soon; not strictly launch-blocking)

**Customer**
- **Documents "Sign and submit" is a no-op** — ticking consents shows "✓ Submitted, we'll be in touch" but nothing is written and no staff notification fires (`app/account/documents/page.jsx`). Either record it or change the copy. *(Individual uploads do persist.)*
- **News & updates** is a static list and every "Read article" link points at the generic `/blog` index, not the article (`lib/data/blog.js`). Wire a real feed or fix links/copy.
- **Applying for a home never reaches the CRM** — `applyForHome` has `// TODO(crm): … Pipedrive deal`; the row is created but no pipeline sync (`lib/applications.js`). Confirm acceptable for launch.

**Admin**
- **Customer-detail actions have no error handling** — stage/plan/document changes `await` the mutation with no try/catch, so a failure shows *nothing* happening and no error (`app/admin/[id]/page.jsx`).
- **"Quick actions" are no-ops** — "Send document reminder" / "Invite to a viewing" only append to an in-memory log; remove or wire them.
- **Invited partners need a manual SQL step** (`grant-partner.sql`) — same root as B1; automate or clearly assign ownership.

**Partner**
- **"Mark paid" fails silently** — on RPC error it reverts with no message (`lib/partnerPayments.js:76-80`).

---

## POLISH

- Dead controls: header notification bell, Documents "Download template", dashboard "Book a slot" CTA (no handlers).
- Homes empty state says "No homes match those filters" even with no filters active.
- Property status `occupied` (migration 0025) isn't in the listings status label/tone map, so it renders with a raw fallback label.
- Partner payments copy references a "future Xero / bank-feed integration" — confirm it's acceptable partner-facing language.

---

## Suggested go-live sequence

1. **Kill the demo fallbacks (A1–A4)** and fix the one payments import (A2) — this is the headline trust risk and touches all three portals.
2. **Close partner provisioning (B1–B3)** — automate the `role='partner'` grant, set the service-role key in Vercel, widen the doc storage policy. Without these the partner portal can't onboard anyone.
3. **Finalise legal (C)** — get `/privacy` + `/terms` signed off and strip the scaffold banner.
4. **Run the must-confirm checklist** — env vars, migrations, demo-data cleanup, Willowtide figures, branch merge, domain/DNS/auth-URLs.
5. **Mop up should-fix / polish** as time allows.
6. **Smoke-test each role end-to-end on production** (new customer, approved customer, a partner, a staff member) before repointing the website's Log in button.
