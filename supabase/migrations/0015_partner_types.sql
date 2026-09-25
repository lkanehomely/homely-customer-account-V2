-- Partner types are now: Development / Institutional Investor / Private Investor.
-- The partner_type enum already includes 'development' (added in 0009); 'capital'
-- is retired. Postgres can't drop an enum value in place, so 'capital' stays
-- defined but unused; we change the default and migrate existing rows.
-- Run after 0001–0014. Idempotent.
alter table public.partners alter column type set default 'development';
update public.partners set type = 'development' where type = 'capital';
