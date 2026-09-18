// ── DEMO MODE ────────────────────────────────────────────────────────────────
// Single switch for all the prototype-only scaffolding that must NOT appear in
// production: the stage switcher bar, the "DEMO · staff view" admin badge, and
// the "this isn't wired to real auth/CRM" captions on login, messages,
// documents and account.
//
// While there is no real backend, keep this `true` so the team can preview every
// journey stage. When the real auth + admin-owned stage land (Stages A/B of
// BACKEND-PLAN.md), flip it to `false` — that alone strips every demo affordance
// from the UI. Then delete this file and the `DEMO_MODE &&` guards.
export const DEMO_MODE = false;
