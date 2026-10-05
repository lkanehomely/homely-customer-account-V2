-- ============================================================================
-- Add the "option fee / month" to homes directly. Previously only lived on
-- home_types (as `option`), which was awkward for single-unit listings — the
-- new business model has each row in the Homely available-homes portfolio
-- being its own listing, not a development with multiple unit types.
-- ============================================================================

alter table public.homes add column if not exists option numeric;
