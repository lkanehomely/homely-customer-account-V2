-- ============================================================================
-- Partner portal — rent-to-own income model (supersedes the capital fields in
-- 0009). Adds the columns the portal now reads: per-property rent / option fee /
-- upfront / income / values / yield / occupier / occupancy status, partner
-- company details, and a milestone type. Additive + idempotent — run after 0009.
--
-- The old 0009 columns (committed/deployed/ownership_pct/build_status and the
-- drawdown/distribution payments) are left in place but unused; the app ignores
-- payment `kind`, treating partner_payments as a plain contracted schedule.
-- ============================================================================

-- ── partners: company / contact details shown on the Account page ────────────
alter table public.partners add column if not exists company     text;
alter table public.partners add column if not exists company_reg  text;
alter table public.partners add column if not exists address      text;
alter table public.partners add column if not exists phone        text;

-- ── partner_properties: rent-to-own economics + occupier snapshot ────────────
alter table public.partner_properties add column if not exists occupier_name      text;
alter table public.partner_properties add column if not exists occupancy_status   text default 'available'; -- available | reserved | occupied | purchased
alter table public.partner_properties add column if not exists monthly_rent       numeric;
alter table public.partner_properties add column if not exists monthly_option_fee numeric;
alter table public.partner_properties add column if not exists upfront_payment    numeric;
alter table public.partner_properties add column if not exists income_to_date     numeric;
alter table public.partner_properties add column if not exists expected_income    numeric;
alter table public.partner_properties add column if not exists projected_value    numeric;
alter table public.partner_properties add column if not exists yield_pct          numeric;
alter table public.partner_properties add column if not exists start_date         date;

-- ── partner_milestones: a type for the icon/label (tenancy/move-in/valuation/…)
alter table public.partner_milestones add column if not exists mtype text;
