-- ============================================================================
-- Add 'occupied' as a first-class home status.
--
-- Lifecycle: coming-soon → available → reserved → occupied → sold
-- 'available' retains its slug but renders as "Available now" in the UI.
-- 'let' stays in the check constraint for backward compatibility; it maps to
-- the same UX treatment as 'occupied' until the data is migrated.
--
-- Filtering: the customer /account/homes browser and the public website
-- /homes listing both hide 'occupied' AND 'sold' at the base layer, so
-- status alone drives visibility — no need to also toggle placeholder.
--
-- Backfill: Willowtide's three homes were seeded as 'sold' + placeholder=true
-- because 'occupied' didn't exist yet. Flip them to the correct status now.
-- Idempotent.
-- ============================================================================

-- homes.status
alter table public.homes drop constraint if exists homes_status_check;
alter table public.homes add constraint homes_status_check
  check (status in ('available', 'coming-soon', 'reserved', 'occupied', 'sold', 'let'));

-- home_types.status
alter table public.home_types drop constraint if exists home_types_status_check;
alter table public.home_types add constraint home_types_status_check
  check (status in ('available', 'coming-soon', 'reserved', 'occupied', 'sold', 'let'));

-- Backfill: Willowtide's three let homes are occupied, not sold.
update public.homes
   set status = 'occupied'
 where id in ('kylemore-wood-killiney', '12-cushina-ave-portarlington', '25-the-bailey-naas')
   and status = 'sold';
