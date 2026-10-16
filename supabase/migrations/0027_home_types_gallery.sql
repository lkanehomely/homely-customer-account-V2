-- Per-unit photo galleries.
--
-- Each home type (unit) can now hold multiple photos. The legacy single
-- `image` column is kept as the cover (gallery[0]) for backward compatibility
-- with anything still reading it. Additive and non-destructive.

alter table public.home_types
  add column if not exists gallery text[] not null default '{}';

-- Backfill: move any existing single image into the gallery so nothing is lost.
update public.home_types
set gallery = array[image]
where (gallery is null or gallery = '{}')
  and image is not null and image <> '';
