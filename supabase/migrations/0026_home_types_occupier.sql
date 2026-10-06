-- ============================================================================
-- home_types.occupier — per-unit occupier name for multi-unit developments.
--
-- A development (homes row with 1+ home_types) assigns ONE partner at the
-- top-level but may have different occupiers in each unit (e.g. Riverside
-- Manor — unit 1 occupied by X, unit 2 vacant, unit 3 reserved for Y).
-- We store the occupier per unit type so the admin can set them individually
-- and the partner portal can list them per unit.
--
-- Single-let homes (no home_types) keep using partner_properties.occupier_name
-- as before. The home-level field in the admin UI stays as "Occupier name"
-- for those; the per-unit field is used when the development toggle is on.
-- Idempotent.
-- ============================================================================

alter table public.home_types add column if not exists occupier text;
