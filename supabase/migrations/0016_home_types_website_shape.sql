-- ============================================================================
-- Expand home_types with the per-unit fields the Homely marketing website
-- (homely-website) renders on each development detail page: beds (as a text
-- label like "1 bed"), property_type ("Apartment"), size (sq.m), status
-- (listing-level availability), remaining (free-text badge like "2 left"),
-- and an optional per-unit image URL.
--
-- Also adds a `placeholder` flag on homes so the website can show the
-- "Indicative figures" callout for developments whose numbers are not yet
-- firmed up — matches the existing `placeholder: true` convention in the
-- website's content/properties.ts that we are migrating away from.
--
-- The marketing site previously parsed everything out of two text fields
-- (home_types.spec = "1 bed · Apartment · 52 m²", home_types.note =
-- "2 left") — a straight schema→UI mismatch. Expanding here means
-- /admin/properties stays the single source of truth, and the website can
-- render structured UI without parsing display strings.
--
-- Columns are nullable so existing seeded rows don't need a backfill — staff
-- fill them in via /admin/properties as real listings land.
-- ============================================================================

alter table public.home_types add column if not exists beds text;
alter table public.home_types add column if not exists property_type text;
alter table public.home_types add column if not exists size_sqm integer;
alter table public.home_types add column if not exists remaining text;
alter table public.home_types add column if not exists image text;

alter table public.home_types add column if not exists status text default 'available';
alter table public.home_types drop constraint if exists home_types_status_check;
alter table public.home_types add constraint home_types_status_check
  check (status in ('available', 'coming-soon', 'reserved', 'sold', 'let'));

alter table public.homes add column if not exists placeholder boolean not null default false;
