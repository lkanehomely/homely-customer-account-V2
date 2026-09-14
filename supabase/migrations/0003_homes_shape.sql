-- ============================================================================
-- Align the homes columns with the real listing shape. Run after 0001/0002,
-- before seeding. The homes table is empty at this point, so these are trivial.
-- Idempotent.
--
-- The listing model uses display strings where 0001 assumed integers/enum:
--   beds       "1-3 bed"            (not an int)
--   remaining  "Only 3 remaining"   (not an int)
--   term       "3–5 years"          (a display string; the month count lives on
--                                     plans.term_months for a customer's plan)
--   status     includes 'sold'
-- ============================================================================

alter table public.homes alter column beds type text using beds::text;
alter table public.homes alter column remaining type text using remaining::text;

alter table public.homes drop column if exists term_months;
alter table public.homes add column if not exists term text;

-- status: enum → text + check, so listing statuses can evolve without enum
-- migrations and to include 'sold'.
alter table public.homes alter column status drop default;
alter table public.homes alter column status type text using status::text;
alter table public.homes alter column status set default 'available';
alter table public.homes drop constraint if exists homes_status_check;
alter table public.homes add constraint homes_status_check
  check (status in ('available', 'coming-soon', 'reserved', 'sold', 'let'));
