-- ============================================================================
-- Store floor areas as numeric (not int) so fractional square-metres survive
-- round-tripping — some live units are 52.5 m², 81.7 m², etc. Previously
-- int-rounded, which looked like a value edit on save.
-- ============================================================================

alter table public.homes alter column size_sqm type numeric(6,1);
alter table public.home_types alter column size_sqm type numeric(6,1);
