-- ============================================================================
-- Import the live Homely portfolio into Supabase, source-of-truth for the
-- homely-website listings and the account app's /admin/properties catalogue.
-- Idempotent — ON CONFLICT upserts; re-runs are safe. Replaces the earlier
-- import-website-homes.sql which carried the website's prior placeholder data.
--
-- Source: "Homely Available Homes Portfolio.xlsx" (2026-10-05 — Lucas).
--   Available Now:  4 listings
--   Coming Soon:    3 schemes
--
-- Prerequisites: migrations 0016, 0017 and 0018 applied first (adds the per-
-- unit fields, numeric size_sqm, and homes.option).
--
-- Image URLs reference files still shipped from homely-website's /public/homes
-- directory. Backfill into the homes-media bucket can happen piecemeal via
-- /admin/properties as staff refresh listings.
-- ============================================================================

begin;

-- ─── Available Now ─────────────────────────────────────────────────────────
insert into public.homes (
  id, name, town, county, status, remaining, available_from,
  property_type, beds, baths, size_sqm, ber,
  monthly, option, price, setup_fee, term,
  tone, photo, gallery, features, blurb, placeholder
) values
  -- Riverside Manor — 3 identical Cedar units at distinct door numbers
  (
    'riverside-manor-d03-kilcullen', 'D03 Riverside Manor',
    'Kilcullen, Co. Kildare', 'Kildare',
    'available', null, null,
    'Apartment', '1 bed', 1, null, 'A',
    1700, 420, 330000, null, null,
    null, '/homes/riverside-dev/0176-1.jpg',
    to_jsonb(array['/homes/riverside-dev/0176-1.jpg','/homes/homely/riverside-kitchen.jpg','/homes/homely/riverside-living.jpg','/homes/homely/riverside-bedroom-green.jpg','/homes/homely/riverside-bedroom-red.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER A-Rated','Air Source Heat Pump']),
    '1-bedroom ground floor apartment with own door access, designated car parking space, rear terrace overlooking the River Liffey.',
    false
  ),
  (
    'riverside-manor-d05-kilcullen', 'D05 Riverside Manor',
    'Kilcullen, Co. Kildare', 'Kildare',
    'available', null, null,
    'Apartment', '1 bed', 1, null, 'A',
    1700, 420, 330000, null, null,
    null, '/homes/riverside-dev/0176-1.jpg',
    to_jsonb(array['/homes/riverside-dev/0176-1.jpg','/homes/homely/riverside-kitchen.jpg','/homes/homely/riverside-living.jpg','/homes/homely/riverside-bedroom-green.jpg','/homes/homely/riverside-bedroom-red.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER A-Rated','Air Source Heat Pump']),
    '1-bedroom ground floor apartment with own door access, designated car parking space, rear terrace overlooking the River Liffey.',
    false
  ),
  (
    'riverside-manor-d07-kilcullen', 'D07 Riverside Manor',
    'Kilcullen, Co. Kildare', 'Kildare',
    'available', null, null,
    'Apartment', '1 bed', 1, null, 'A',
    1700, 420, 330000, null, null,
    null, '/homes/riverside-dev/0176-1.jpg',
    to_jsonb(array['/homes/riverside-dev/0176-1.jpg','/homes/homely/riverside-kitchen.jpg','/homes/homely/riverside-living.jpg','/homes/homely/riverside-bedroom-green.jpg','/homes/homely/riverside-bedroom-red.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER A-Rated','Air Source Heat Pump']),
    '1-bedroom ground floor apartment with own door access, designated car parking space, rear terrace overlooking the River Liffey. Newly built.',
    false
  ),
  -- Clós na Croise — 3-bed refurbished apartment
  (
    'clos-na-croise-38-ballivor', '38 Clós na Croise',
    'Ballivor, Co. Meath', 'Meath',
    'available', null, null,
    'Apartment', '3 bed', 1, null, 'B',
    1850, 400, 285000, null, null,
    null, '/homes/ballivor/Kitchen-Area.jpg',
    to_jsonb(array['/homes/ballivor/Kitchen-Area.jpg','/homes/ballivor/Living-Room-Illustration.jpg','/homes/ballivor/Back-Bedroom.jpg','/homes/ballivor/Main-Bathroom.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER B-Rated','Air Source Heat Pump']),
    '3-bedroom ground floor apartment with own door access and parking. Recently refurbished.',
    false
  ),

-- ─── Coming Soon ───────────────────────────────────────────────────────────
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
  (
    'athy-kildare', 'Athy',
    'Athy, Co. Kildare', 'Kildare',
    'coming-soon', null, 'Q2 2027',
    null, '3 bed', null, null, null,
    1700, 400, 350000, null, null,
    null, '/homes/home-7.jpg',
    to_jsonb(array['/homes/home-7.jpg','/homes/home-8.jpg','/homes/home-9.jpg']),
    to_jsonb(array['New build','3 bedrooms','Co. Kildare location']),
    'New-build 3-bedroom homes coming to Athy, Co. Kildare in Q2 2027. Join the waitlist to register your interest.',
    false
  ),
  (
    'portarlington-laois', 'Portarlington',
    'Portarlington, Co. Laois', 'Laois',
    'coming-soon', null, 'Q2 2027',
    null, '3 bed', null, null, null,
    1700, 400, 350000, null, null,
    null, '/homes/homely/cushina-outside.jpg',
    to_jsonb(array['/homes/homely/cushina-outside.jpg','/homes/homely/cushina-kitchen.jpg','/homes/homely/cushina-living.jpg','/homes/homely/cushina-dining.jpg','/homes/homely/cushina-bedroom.jpg','/homes/homely/cushina-bathroom.jpg','/homes/homely/cushina-garden.jpg']),
    to_jsonb(array['New build','3 bedrooms','Co. Laois location','On the Dublin commuter rail line']),
    'New-build 3-bedroom homes coming to Portarlington, Co. Laois in Q2 2027. Join the waitlist to register your interest.',
    false
  )
on conflict (id) do update set
  name = excluded.name,
  town = excluded.town,
  county = excluded.county,
  status = excluded.status,
  remaining = excluded.remaining,
  available_from = excluded.available_from,
  property_type = excluded.property_type,
  beds = excluded.beds,
  baths = excluded.baths,
  size_sqm = excluded.size_sqm,
  ber = excluded.ber,
  monthly = excluded.monthly,
  option = excluded.option,
  price = excluded.price,
  photo = excluded.photo,
  gallery = excluded.gallery,
  features = excluded.features,
  blurb = excluded.blurb,
  placeholder = excluded.placeholder;

-- No unit types needed — each row above is a single-unit listing.
-- Clear any previous home_types rows for these ids, just in case the earlier
-- placeholder import populated them.
delete from public.home_types where home_id in (
  'riverside-manor-d03-kilcullen','riverside-manor-d05-kilcullen','riverside-manor-d07-kilcullen',
  'clos-na-croise-38-ballivor',
  'castletroy-limerick','athy-kildare','portarlington-laois'
);

commit;
