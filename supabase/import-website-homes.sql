-- ============================================================================
-- One-off import: seed the Supabase `homes` + `home_types` tables with the
-- 7 developments the Homely marketing website (homely-website) was rendering
-- out of its hardcoded content/properties.ts file. All marked placeholder=true
-- so the public listing shows the "Indicative figures" callout until staff
-- replace them with the real values via /admin/properties.
--
-- Idempotent: ON CONFLICT upserts; home_types are deleted and re-inserted per
-- home. Safe to re-run.
--
-- Run against the LIVE Homely Supabase project. Prerequisites:
--   • migrations 0016 and 0017 applied (schema expansion + numeric size_sqm)
--   • image URLs below point at files under homely-website/public/homes/* which
--     resolve on www.ownhomely.com — leave as-is until the images are backfilled
--     into the homes-media bucket.
-- ============================================================================

begin;

-- -------- Homes (upsert) ---------------------------------------------------
insert into public.homes (
  id, name, town, county, status, remaining, available_from,
  property_type, beds, baths, size_sqm, ber,
  monthly, price, setup_fee, term,
  tone, photo, gallery, features, blurb, placeholder
) values
  (
    'riverside-manor-kildare', 'Riverside Manor', 'Kilcullen, Co. Kildare', 'Kildare',
    'available', 'Only 3 remaining', null,
    'Duplex', '1-3 bed', 2, 111, null,
    1800, 395000, null, null,
    null, '/homes/riverside-dev/0176-1.jpg',
    array['/homes/riverside-dev/0176-1.jpg','/homes/homely/riverside-kitchen.jpg','/homes/homely/riverside-living.jpg','/homes/homely/riverside-bedroom-green.jpg','/homes/homely/riverside-bedroom-red.jpg'],
    array['A2 BER with air-to-water heat pumps','On the River Liffey in Kilcullen village','45 minutes to Dublin via the M9','Own-door access and parking','Open-plan kitchen and living'],
    'Brand-new A2-rated homes in the heart of Kilcullen, Co. Kildare, on the River Liffey and just 45 minutes from Dublin via the M9. A mix of one and two-bed apartments and a three-bed duplex, with air-to-water heat pumps throughout.',
    true
  ),
  (
    'hazel-mews-limerick', 'Hazel Mews', 'Castletroy, Co. Limerick', 'Limerick',
    'coming-soon', 'Only 7 remaining', 'Q1 2027',
    'House', '3-4 bed', 3, 115, null,
    2650, 365000, null, null,
    null, '/homes/hazel/hazel-mews-1-1.jpg',
    array['/homes/hazel/hazel-mews-1-1.jpg','/homes/hazel/hazel-mews-2-1.jpg'],
    array['6 three-bed semi-detached homes','1 four-bed family home','BER A-rated, modern construction','6 min to University of Limerick','Customise your interior with Hapi Homes','Secure your home from €12,500'],
    'A collection of three and four-bed terraced and semi-detached homes in Castletroy, Limerick, just six minutes from the University of Limerick and 17 from the city. BER A-rated, with digital interior customisation through Hapi Homes. Join the waitlist to register your interest.',
    true
  ),
  (
    'castletroy-limerick', 'Castletroy Development', 'Castletroy, Co. Limerick', 'Limerick',
    'coming-soon', null, 'Q4 2027',
    'Apartment', '1-3 bed', 2, 95, null,
    2000, 320000, null, null,
    null, '/homes/ext/newtown-castletroy.jpg',
    array['/homes/ext/newtown-castletroy.jpg','/homes/home-7.jpg','/homes/home-8.jpg','/homes/home-9.jpg'],
    array['One, two and three-bed homes','Available Q4 2027','Beside the University of Limerick','A-rated, energy efficient','Excellent transport links'],
    'Our new Monaleen Road development brings one, two and three-bed homes to one of Limerick''s most connected suburbs, beside the University of Limerick. Available Q4 2027, join the waitlist to be first to hear.',
    true
  ),
  (
    'clos-na-croise-ballivor-meath', 'Clós na Croise, Ballivor', 'Ballivor, Co. Meath', 'Meath',
    'available', 'Only 4 remaining', null,
    'Apartment', '2-3 bed', 2, 90, null,
    1800, 295000, null, null,
    null, '/homes/ballivor/Kitchen-Area.jpg',
    array['/homes/ballivor/Kitchen-Area.jpg','/homes/ballivor/Living-Room-Illustration.jpg','/homes/ballivor/Back-Bedroom.jpg','/homes/ballivor/Main-Bathroom.jpg'],
    array['B2 BER, energy efficient','Private own-door access and parking','Pet-friendly','Furnished or unfurnished','Walking distance to village amenities','Mortgage coaching with Engage Financial'],
    'Newly refurbished, own-door apartments in the heart of Ballivor village, Co. Meath. Two and three-bed homes, B-rated and pet-friendly, with private parking and an easy commute to Dublin and the Midlands.',
    true
  ),
  (
    'cushina-avenue-portarlington', 'Cushina Avenue', 'Portarlington, Co. Laois', 'Laois',
    'coming-soon', null, null,
    'House', '3 bed', 2, 104, null,
    1500, 315000, null, null,
    null, '/homes/homely/cushina-outside.jpg',
    array['/homes/homely/cushina-outside.jpg','/homes/homely/cushina-kitchen.jpg','/homes/homely/cushina-living.jpg','/homes/homely/cushina-dining.jpg','/homes/homely/cushina-bedroom.jpg','/homes/homely/cushina-bathroom.jpg','/homes/homely/cushina-garden.jpg'],
    array['A-rated, energy efficient','Three-bed semi-detached homes','Private gardens and parking','Walk to Portarlington town','On the Dublin commuter rail line'],
    'Three-bed A-rated family homes at Cushina Avenue, Dunkeel''s new development in Portarlington, Co. Laois, within easy reach of the town and the Dublin commuter rail line. Join the waitlist to register your interest.',
    true
  ),
  (
    'kylemore-killiney-dublin', 'Kylemore', 'Killiney, Co. Dublin', 'Dublin',
    'sold', null, null,
    'House', '4 bed', 2, 130, null,
    5500, 925000, null, null,
    null, '/homes/homely/kylemore-exterior.jpg',
    array['/homes/homely/kylemore-exterior.jpg','/homes/homely/kylemore-living.jpg','/homes/homely/kylemore-kitchen.jpg','/homes/homely/kylemore-dining.jpg','/homes/homely/kylemore-bedroom.jpg','/homes/homely/kylemore-bathroom.jpg'],
    array['A-rated energy efficiency','Four bedrooms over three floors','Minutes from Killiney beach and DART','High-specification finish','Marlet Property Group development'],
    'A four-bed family home at Kylemore, Marlet''s exclusive development on Church Road, Killiney, minutes from the beach and the DART, with easy access to the M50.',
    true
  ),
  (
    'the-bailey-naas-kildare', 'The Bailey', 'Naas, Co. Kildare', 'Kildare',
    'reserved', null, null,
    'House', '4 bed', 3, 160, null,
    2600, 525000, null, null,
    null, '/homes/homely/bailey-front.jpg',
    array['/homes/homely/bailey-front.jpg','/homes/homely/bailey-kitchen.jpg','/homes/homely/bailey-hall.jpg','/homes/homely/bailey-night.jpg'],
    array['A-rated energy efficiency','Four bedrooms over three floors','Utility and downstairs WC','Private rear garden and parking','Walk to Naas town centre'],
    'A spacious four-bed family home at The Bailey, Naas, Co. Kildare. A-rated and finished to a high standard over three floors, on the doorstep of the town and an easy commute to Dublin.',
    true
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
  monthly = excluded.monthly,
  price = excluded.price,
  photo = excluded.photo,
  gallery = excluded.gallery,
  features = excluded.features,
  blurb = excluded.blurb,
  placeholder = excluded.placeholder;

-- -------- Home types (replace per home) ------------------------------------
delete from public.home_types where home_id in (
  'riverside-manor-kildare','hazel-mews-limerick','castletroy-limerick',
  'clos-na-croise-ballivor-meath','cushina-avenue-portarlington',
  'kylemore-killiney-dublin','the-bailey-naas-kildare'
);

insert into public.home_types (
  home_id, name, beds, property_type, size_sqm, status, remaining, image,
  rent, option, spec, note, sort
) values
  -- Riverside Manor
  ('riverside-manor-kildare', 'The Cedar', '1 bed', 'Apartment', 52.5, 'available', '2 left', '/homes/riverside-dev/0176-1.jpg', 1800, 420, '1 bed · Apartment · 52.5 m²', null, 0),
  ('riverside-manor-kildare', 'The Beech', '2 bed', 'Apartment', 81.7, 'reserved', null, '/homes/riverside-dev/0194.jpg', 2200, 500, '2 bed · Apartment · 81.7 m²', 'Reserved', 1),
  ('riverside-manor-kildare', 'The Elm', '3 bed', 'Duplex', 111, 'available', '1 left', '/homes/homely/riverside-living.jpg', 2650, 580, '3 bed · Duplex · 111 m²', null, 2),
  -- Hazel Mews
  ('hazel-mews-limerick', '3-bed semi-detached', '3 bed', 'House', null, 'coming-soon', '6 left', '/homes/hazel/hazel-mews-1-1.jpg', 2650, null, '3 bed · House', null, 0),
  ('hazel-mews-limerick', '4-bed home', '4 bed', 'House', null, 'coming-soon', '1 left', '/homes/hazel/hazel-mews-2-1.jpg', null, null, '4 bed · House', null, 1),
  -- Castletroy
  ('castletroy-limerick', '1-bed apartment', '1 bed', 'Apartment', null, 'coming-soon', null, '/homes/ext/newtown-castletroy.jpg', 2000, 500, '1 bed · Apartment', null, 0),
  ('castletroy-limerick', '2-bed apartment', '2 bed', 'Apartment', null, 'coming-soon', null, '/homes/home-7.jpg', 2400, 600, '2 bed · Apartment', null, 1),
  ('castletroy-limerick', '3-bed home', '3 bed', 'House', null, 'coming-soon', null, '/homes/home-8.jpg', 2600, 650, '3 bed · House', null, 2),
  -- Clós na Croise
  ('clos-na-croise-ballivor-meath', '2-bed apartment', '2 bed', 'Apartment', null, 'available', null, '/homes/ballivor/Living-Room-Illustration.jpg', 1450, null, '2 bed · Apartment', null, 0),
  ('clos-na-croise-ballivor-meath', '3-bed apartment', '3 bed', 'Apartment', null, 'available', null, '/homes/ballivor/Kitchen-Area.jpg', 1800, 400, '3 bed · Apartment', null, 1);

commit;
