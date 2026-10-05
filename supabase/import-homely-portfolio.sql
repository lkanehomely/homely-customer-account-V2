-- ============================================================================
-- Import the live Homely portfolio into Supabase — source of truth for the
-- homely-website listings and the account app's /admin/properties catalogue.
-- Idempotent — ON CONFLICT upserts; home_types for the touched homes are
-- deleted and re-inserted.
--
-- Source: "Homely Available Homes Portfolio.xlsx" (2026-10-05 — Lucas).
--
-- Model:
--   * `homes` row with no `home_types`  = single-unit listing (one-off home).
--   * `homes` row WITH `home_types`     = multi-unit development; each unit
--     type carries beds / propertyType / size / rent / option / available_count
--     — the website and the customer account render the development as ONE
--     card, with per-unit cards on the detail page.
--
-- From the sheet:
--   Available Now
--     Riverside Manor (Kilcullen, Co. Kildare) — development, 1 unit type
--       "The Cedar" with available_count = 3 (D03, D05, D07).
--     38 Clós na Croise (Ballivor, Co. Meath) — single-unit listing.
--   Coming Soon
--     Castletroy, Co. Limerick (Q1 2028) — development, 3 unit types (2-4 bed).
--     Athy, Co. Kildare (Q2 2027) — development, 1 unit type (3 bed).
--     Portarlington, Co. Laois (Q2 2027) — development, 1 unit type (3 bed).
--
-- Prereqs: migrations 0016, 0017, 0018, 0019 applied first.
-- ============================================================================

begin;

-- ─── Homes (upsert) ────────────────────────────────────────────────────────
insert into public.homes (
  id, name, town, county, status, remaining, available_from,
  property_type, beds, baths, size_sqm, ber,
  monthly, option, price, setup_fee, term,
  tone, photo, gallery, features, blurb, placeholder
) values
  -- Riverside Manor — development (1 unit type with 3 available)
  (
    'riverside-manor-kilcullen', 'Riverside Manor',
    'Kilcullen, Co. Kildare', 'Kildare',
    'available', null, null,
    'Apartment', '1 bed', 1, null, 'A',
    1700, 420, 330000, null, null,
    null, '/homes/riverside-dev/0176-1.jpg',
    to_jsonb(array['/homes/riverside-dev/0176-1.jpg','/homes/homely/riverside-kitchen.jpg','/homes/homely/riverside-living.jpg','/homes/homely/riverside-bedroom-green.jpg','/homes/homely/riverside-bedroom-red.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER A-Rated','Air Source Heat Pump']),
    '1-bedroom ground floor apartments at Riverside Manor, Kilcullen, Co. Kildare — own door access, designated parking, and rear terraces overlooking the River Liffey. Alchemy Homes development.',
    false
  ),
  -- Clós na Croise — single-unit listing
  (
    'clos-na-croise-38-ballivor', '38 Clós na Croise',
    'Ballivor, Co. Meath', 'Meath',
    'available', null, null,
    'Apartment', '3 bed', 1, null, 'B',
    1850, 400, 285000, null, null,
    null, '/homes/ballivor/Kitchen-Area.jpg',
    to_jsonb(array['/homes/ballivor/Kitchen-Area.jpg','/homes/ballivor/Living-Room-Illustration.jpg','/homes/ballivor/Back-Bedroom.jpg','/homes/ballivor/Main-Bathroom.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER B-Rated','Air Source Heat Pump']),
    '3-bedroom ground floor apartment at 38 Clós na Croise, Ballivor, Co. Meath — own door access, parking, recently refurbished.',
    false
  ),
  -- Castletroy — coming-soon development
  (
    'castletroy-limerick', 'Castletroy',
    'Castletroy, Co. Limerick', 'Limerick',
    'coming-soon', null, 'Q1 2028',
    null, '2-4 bed', null, null, null,
    1850, 400, 350000, null, null,
    null, '/homes/ext/newtown-castletroy.jpg',
    to_jsonb(array['/homes/ext/newtown-castletroy.jpg','/homes/home-7.jpg','/homes/home-8.jpg','/homes/home-9.jpg']),
    to_jsonb(array['New-build scheme','2 to 4 bedrooms','Convenient Limerick location']),
    'A new Homely/Alchemy scheme coming to Castletroy, Co. Limerick in Q1 2028. A mix of two to four-bedroom homes from €350,000. Join the waitlist to be first to hear.',
    false
  ),
  -- Athy — coming-soon development
  (
    'athy-kildare', 'Athy',
    'Athy, Co. Kildare', 'Kildare',
    'coming-soon', null, 'Q2 2027',
    null, '3 bed', null, null, null,
    1700, 400, 350000, null, null,
    null, '/homes/home-7.jpg',
    to_jsonb(array['/homes/home-7.jpg','/homes/home-8.jpg','/homes/home-9.jpg']),
    to_jsonb(array['New build','3 bedrooms','Co. Kildare location']),
    'New-build 3-bedroom homes coming to Athy, Co. Kildare in Q2 2027. SIEC development. Join the waitlist to register your interest.',
    false
  ),
  -- Portarlington — coming-soon development
  (
    'portarlington-laois', 'Portarlington',
    'Portarlington, Co. Laois', 'Laois',
    'coming-soon', null, 'Q2 2027',
    null, '3 bed', null, null, null,
    1700, 400, 350000, null, null,
    null, '/homes/homely/cushina-outside.jpg',
    to_jsonb(array['/homes/homely/cushina-outside.jpg','/homes/homely/cushina-kitchen.jpg','/homes/homely/cushina-living.jpg','/homes/homely/cushina-dining.jpg','/homes/homely/cushina-bedroom.jpg','/homes/homely/cushina-bathroom.jpg','/homes/homely/cushina-garden.jpg']),
    to_jsonb(array['New build','3 bedrooms','Co. Laois location','On the Dublin commuter rail line']),
    'New-build 3-bedroom homes coming to Portarlington, Co. Laois in Q2 2027. SIEC development. Join the waitlist to register your interest.',
    false
  )
on conflict (id) do update set
  name = excluded.name, town = excluded.town, county = excluded.county,
  status = excluded.status, remaining = excluded.remaining, available_from = excluded.available_from,
  property_type = excluded.property_type, beds = excluded.beds, baths = excluded.baths,
  size_sqm = excluded.size_sqm, ber = excluded.ber,
  monthly = excluded.monthly, option = excluded.option, price = excluded.price,
  photo = excluded.photo, gallery = excluded.gallery, features = excluded.features,
  blurb = excluded.blurb, placeholder = excluded.placeholder;

-- ─── Clean out stale rows + home_types for everything we're touching ──────
-- Legacy ids from the earlier placeholder import, plus the per-unit ids we're
-- consolidating into one Riverside Manor row.
delete from public.homes where id in (
  'riverside-manor-kildare','hazel-mews-limerick','cushina-avenue-portarlington',
  'kylemore-killiney-dublin','the-bailey-naas-kildare',
  'riverside-manor-d03-kilcullen','riverside-manor-d05-kilcullen','riverside-manor-d07-kilcullen'
);
delete from public.home_types where home_id in (
  'riverside-manor-kilcullen','clos-na-croise-38-ballivor',
  'castletroy-limerick','athy-kildare','portarlington-laois'
);

-- ─── Unit types for the developments ──────────────────────────────────────
insert into public.home_types (
  home_id, name, beds, property_type, size_sqm, status, available_count,
  rent, option, image, spec, sort
) values
  -- Riverside Manor: one Cedar unit type with 3 available
  (
    'riverside-manor-kilcullen', 'The Cedar',
    '1 bed', 'Apartment', 52.5, 'available', 3,
    1700, 420,
    '/homes/riverside-dev/0176-1.jpg',
    '1 bed · Apartment · 52.5 m²',
    0
  ),
  -- Castletroy: 2-4 bed mix, counts TBC
  ('castletroy-limerick', '2-bed home', '2 bed', null, null, 'coming-soon', null, 1850, 400, '/homes/ext/newtown-castletroy.jpg', '2 bed', 0),
  ('castletroy-limerick', '3-bed home', '3 bed', null, null, 'coming-soon', null, 2000, 450, '/homes/home-8.jpg', '3 bed', 1),
  ('castletroy-limerick', '4-bed home', '4 bed', null, null, 'coming-soon', null, 2300, 500, '/homes/home-9.jpg', '4 bed', 2),
  -- Athy: 3-bed homes
  ('athy-kildare', '3-bed home', '3 bed', null, null, 'coming-soon', null, 1700, 400, '/homes/home-7.jpg', '3 bed', 0),
  -- Portarlington: 3-bed homes
  ('portarlington-laois', '3-bed home', '3 bed', null, null, 'coming-soon', null, 1700, 400, '/homes/homely/cushina-outside.jpg', '3 bed', 0);

commit;
