-- ============================================================================
-- One-off: converge the homes catalogue on the final 5-listing portfolio.
--
-- 1. Delete any home whose id isn't in the target set (plus its home_types).
-- 2. Fix the Clós mojibake if it crept in from clipboard encoding.
-- 3. Re-upsert the 5 target rows using U&'...' Unicode escapes so the ó
--    character cannot be corrupted by the client encoding path.
--
-- Safe to run after the main import. Idempotent.
-- ============================================================================

begin;

-- 1. Prune stale rows (anything outside the final 5 ids).
delete from public.home_types
 where home_id not in (
   'riverside-manor-kilcullen', 'clos-na-croise-38-ballivor',
   'castletroy-limerick', 'athy-kildare', 'portarlington-laois'
 );
delete from public.homes
 where id not in (
   'riverside-manor-kilcullen', 'clos-na-croise-38-ballivor',
   'castletroy-limerick', 'athy-kildare', 'portarlington-laois'
 );

-- 2. Re-upsert the 5 using Unicode escapes for the Clos name so no mojibake.
insert into public.homes (
  id, name, town, county, status, remaining, available_from,
  property_type, beds, baths, size_sqm, ber,
  monthly, option, price, setup_fee, term,
  tone, photo, gallery, features, blurb, placeholder
) values
  (
    'riverside-manor-kilcullen', 'Riverside Manor',
    'Kilcullen, Co. Kildare', 'Kildare',
    'available', null, null,
    'Apartment', '1 bed', 1, null, 'A',
    1700, 420, 330000, null, null,
    null, '/homes/riverside-dev/0176-1.jpg',
    to_jsonb(array['/homes/riverside-dev/0176-1.jpg','/homes/homely/riverside-kitchen.jpg','/homes/homely/riverside-living.jpg','/homes/homely/riverside-bedroom-green.jpg','/homes/homely/riverside-bedroom-red.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER A-Rated','Air Source Heat Pump']),
    '1-bedroom ground floor apartments at Riverside Manor, Kilcullen, Co. Kildare - own door access, designated parking, and rear terraces overlooking the River Liffey. Alchemy Homes development.',
    false
  ),
  (
    'clos-na-croise-38-ballivor', U&'38 Cl\00F3s na Croise',
    'Ballivor, Co. Meath', 'Meath',
    'available', null, null,
    'Apartment', '3 bed', 1, null, 'B',
    1850, 400, 285000, null, null,
    null, '/homes/ballivor/Kitchen-Area.jpg',
    to_jsonb(array['/homes/ballivor/Kitchen-Area.jpg','/homes/ballivor/Living-Room-Illustration.jpg','/homes/ballivor/Back-Bedroom.jpg','/homes/ballivor/Main-Bathroom.jpg']),
    to_jsonb(array['All whitegoods included','Fully floored throughout','Tiled bathroom','BER B-Rated','Air Source Heat Pump']),
    U&'3-bedroom ground floor apartment at 38 Cl\00F3s na Croise, Ballivor, Co. Meath - own door access, parking, recently refurbished.',
    false
  ),
  (
    'castletroy-limerick', 'Castletroy',
    'Castletroy, Co. Limerick', 'Limerick',
    'coming-soon', null, 'Q1 2028',
    null, '2-4 bed', null, null, null,
    1850, 400, 350000, null, null,
    null, '/homes/ext/newtown-castletroy.jpg',
    to_jsonb(array['/homes/ext/newtown-castletroy.jpg','/homes/home-7.jpg','/homes/home-8.jpg','/homes/home-9.jpg']),
    to_jsonb(array['New-build scheme','2 to 4 bedrooms','Convenient Limerick location']),
    'A new Homely/Alchemy scheme coming to Castletroy, Co. Limerick in Q1 2028. A mix of two to four-bedroom homes from EUR350,000. Join the waitlist to be first to hear.',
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
    'New-build 3-bedroom homes coming to Athy, Co. Kildare in Q2 2027. SIEC development. Join the waitlist to register your interest.',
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

-- 3. Unit types for the 4 developments
insert into public.home_types (
  home_id, name, beds, property_type, size_sqm, status, available_count,
  rent, option, image, spec, sort
) values
  ('riverside-manor-kilcullen', 'The Cedar', '1 bed', 'Apartment', 52.5, 'available', 3, 1700, 420, '/homes/riverside-dev/0176-1.jpg', '1 bed - Apartment - 52.5 m2', 0),
  ('castletroy-limerick', '2-bed home', '2 bed', null, null, 'coming-soon', null, 1850, 400, '/homes/ext/newtown-castletroy.jpg', '2 bed', 0),
  ('castletroy-limerick', '3-bed home', '3 bed', null, null, 'coming-soon', null, 2000, 450, '/homes/home-8.jpg', '3 bed', 1),
  ('castletroy-limerick', '4-bed home', '4 bed', null, null, 'coming-soon', null, 2300, 500, '/homes/home-9.jpg', '4 bed', 2),
  ('athy-kildare', '3-bed home', '3 bed', null, null, 'coming-soon', null, 1700, 400, '/homes/home-7.jpg', '3 bed', 0),
  ('portarlington-laois', '3-bed home', '3 bed', null, null, 'coming-soon', null, 1700, 400, '/homes/homely/cushina-outside.jpg', '3 bed', 0);

commit;
