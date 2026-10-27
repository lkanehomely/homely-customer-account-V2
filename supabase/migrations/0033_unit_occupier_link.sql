-- ============================================================================
-- Link an individual unit's occupier to a real customer account.
--
-- units.occupier (text) is the display name; occupier_profile_id is the actual
-- account link. When set, the save path assigns that customer to the unit's home
-- (customer_lifecycle.assigned_home_id) and records the unit label
-- (assigned_property_label), so the assignment transpires across all related
-- accounts: the occupier's own account/journey (shows their specific unit, and
-- unlocks their tenant document access via the existing 0014 policy), the admin,
-- and the partner portal (which already lists the occupier per unit).
--
-- No new RLS needed: occupier_profile_id is just a column under the existing units
-- policies (staff read/write; partner reads units for their own developments).
-- The occupier's OWN view reads their customer_lifecycle (not units), so no unit
-- valuation is ever exposed to the occupier.
--
-- Additive + idempotent. Apply after 0032.
-- ============================================================================

alter table public.units
  add column if not exists occupier_profile_id uuid references public.profiles(id) on delete set null;

create index if not exists units_occupier_profile_idx on public.units(occupier_profile_id);
