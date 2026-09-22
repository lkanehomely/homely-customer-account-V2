-- ============================================================================
-- Add outstanding debt per property (LTV numerator) and backfill the seeded
-- portfolios, so the overview's Loan-to-Value dashboard has real data without a
-- re-seed. Additive + idempotent. Run after 0009–0012 + the seeds.
-- ============================================================================

alter table public.partner_properties add column if not exists loan_amount numeric;

-- Backfill the already-seeded properties (~60–65% LTV of current value).
update public.partner_properties as pp set loan_amount = v.loan
from (values
  ('22222222-0000-0000-0000-000000000001'::uuid, 195000),  -- Clós na Croise
  ('22222222-0000-0000-0000-000000000002'::uuid, 300000),  -- The Bailey
  ('22222222-0000-0000-0000-000000000003'::uuid, 175000),  -- Hazel Mews
  ('22222222-0000-0000-0000-000000000004'::uuid, 190000),  -- Riverside Manor
  ('33333333-0000-0000-0000-000000000001'::uuid, 185000),  -- Castletroy Development (Ashford)
  ('33333333-0000-0000-0000-000000000002'::uuid, 160000),  -- Cushina Avenue (Ashford)
  ('44444444-0000-0000-0000-000000000001'::uuid, 360000)   -- Kylemore (Tamzin)
) as v(id, loan)
where pp.id = v.id;
