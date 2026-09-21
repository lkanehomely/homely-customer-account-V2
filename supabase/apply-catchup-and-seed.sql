-- Homely account/admin — catch-up migrations (0002-0007) + homes seed.
-- Run as ONE block in the Supabase SQL Editor (it's one transaction, so
-- migrations + seed commit together). Idempotent; safe to re-run.
-- =========================================================================

-- ================= 0002_homes_public =================
-- ============================================================================
-- Homes as the shared, public source of truth for listings.
-- Run after 0001. Idempotent (safe to re-run).
--
-- 0001 made homes readable only by signed-in users (fine for the account).
-- Listings are public content and the marketing website (logged-out visitors)
-- must read them too, so we relax READ to anyone. WRITES stay staff-only.
-- ============================================================================

-- Public read on listings (account + website + logged-out visitors).
drop policy if exists homes_read on public.homes;
create policy homes_read on public.homes
  for select using (true);

drop policy if exists home_types_read on public.home_types;
create policy home_types_read on public.home_types
  for select using (true);

-- (homes_staff_write / home_types_staff_write from 0001 stay as-is.)

-- ── Public media bucket for property photos ──────────────────────────────────
-- (The `documents` bucket is deliberately private; property images are public.)
insert into storage.buckets (id, name, public)
values ('homes-media', 'homes-media', true)
on conflict (id) do nothing;

-- Public bucket → files are served publicly via their URL. RLS still governs
-- who can upload/change them: staff only.
drop policy if exists homes_media_public_read on storage.objects;
create policy homes_media_public_read on storage.objects
  for select using (bucket_id = 'homes-media');

drop policy if exists homes_media_staff_write on storage.objects;
create policy homes_media_staff_write on storage.objects
  for insert with check (bucket_id = 'homes-media' and public.is_staff());

drop policy if exists homes_media_staff_update on storage.objects;
create policy homes_media_staff_update on storage.objects
  for update using (bucket_id = 'homes-media' and public.is_staff());

drop policy if exists homes_media_staff_delete on storage.objects;
create policy homes_media_staff_delete on storage.objects
  for delete using (bucket_id = 'homes-media' and public.is_staff());

-- ================= 0003_homes_shape =================
-- ============================================================================
-- Align the homes columns with the real listing shape. Run after 0001/0002,
-- before seeding. The homes table is empty at this point, so these are trivial.
-- Idempotent.
--
-- The listing model uses display strings where 0001 assumed integers/enum:
--   beds       "1-3 bed"            (not an int)
--   remaining  "Only 3 remaining"   (not an int)
--   term       "3–5 years"          (a display string; the month count lives on
--                                     plans.term_months for a customer's plan)
--   status     includes 'sold'
-- ============================================================================

alter table public.homes alter column beds type text using beds::text;
alter table public.homes alter column remaining type text using remaining::text;

alter table public.homes drop column if exists term_months;
alter table public.homes add column if not exists term text;

-- status: enum → text + check, so listing statuses can evolve without enum
-- migrations and to include 'sold'.
alter table public.homes alter column status drop default;
alter table public.homes alter column status type text using status::text;
alter table public.homes alter column status set default 'available';
alter table public.homes drop constraint if exists homes_status_check;
alter table public.homes add constraint homes_status_check
  check (status in ('available', 'coming-soon', 'reserved', 'sold', 'let'));

-- ================= 0004_profile_income =================
-- Household income on the profile (shown in the back-office summary; later fed
-- from the application/affordability step). Run after 0001–0003. Idempotent.
alter table public.profiles add column if not exists income numeric;

-- ================= 0005_waitlist_per_home =================
-- Waitlist is per-home (join the waitlist for a specific coming-soon home), not
-- one row per user. Run after 0001–0004. The table is empty, so this is trivial.
alter table public.waitlist drop constraint if exists waitlist_pkey;
alter table public.waitlist add column if not exists home_id text references public.homes(id) on delete cascade;
alter table public.waitlist add primary key (profile_id, home_id);

-- ================= 0006_assigned_property_label =================
-- A customer can be matched to a home they found themselves (the "choose your
-- own" path) that isn't in the available-homes catalogue. Store that as a free
-- label on the lifecycle record (assigned_home_id stays null for these).
-- Run after 0001–0005. Idempotent.
alter table public.customer_lifecycle add column if not exists assigned_property_label text;

-- ================= 0007_applications_unique =================
-- Prevent duplicate applications for the same customer × home. Without this,
-- a double-submit or race could insert two rows for one (profile_id, home_id),
-- which then breaks hasApplied()/the detail UI. Lets applyForHome() upsert on
-- this pair. home_id stays nullable (null = own-home): NULLs are distinct in a
-- unique index, so a customer can still have several own-home applications.
-- Run after 0001–0006. Idempotent.
create unique index if not exists applications_profile_home_uidx
  on public.applications (profile_id, home_id);

-- ================= seed listings (jsonb) =================
-- Seed listings into homes + home_types. Idempotent (upsert on id).
-- Paste into Supabase SQL Editor AFTER migrations 0001-0007.
-- gallery/features are jsonb columns.
begin;

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('riverside-manor','Riverside Manor','Kilcullen, Co. Kildare','Kildare','Duplex','1-3 bed',2,111,'A2',1800,395000,10000,'3–5 years','available','Only 3 remaining',null,'#9FE1CB','/homes/riverside-manor.jpg',to_jsonb(array['/homes/riverside-manor.jpg','/homes/riverside-kitchen.jpg','/homes/riverside-living.jpg','/homes/riverside-bedroom-green.jpg','/homes/riverside-bedroom-red.jpg']::text[]),to_jsonb(array['A2 BER with air-to-water heat pumps','On the River Liffey in Kilcullen village','45 minutes to Dublin via the M9','Own-door access and parking','Open-plan kitchen and living']::text[]),'Brand-new A2-rated homes in the heart of Kilcullen, Co. Kildare, on the River Liffey and just 45 minutes from Dublin via the M9. A mix of one and two-bed apartments and a three-bed duplex, with air-to-water heat pumps throughout.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='riverside-manor';
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('riverside-manor','The Cedar','1 bed · Apartment · 52.5 m²',1800,420,'2 left',0);
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('riverside-manor','The Beech','2 bed · Apartment · 81.7 m²',2200,500,'Reserved',1);
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('riverside-manor','The Elm','3 bed · Duplex · 111 m²',2650,580,'1 left',2);

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('clos-na-croise','Clós na Croise, Ballivor','Ballivor, Co. Meath','Meath','Apartment','2-3 bed',2,90,'B2',1850,295000,10000,'3–5 years','available','Only 4 remaining',null,'#B5D4F4','/homes/clos-na-croise.jpg',to_jsonb(array['/homes/clos-na-croise.jpg','/homes/clos-2.jpg','/homes/clos-3.jpg','/homes/clos-4.jpg']::text[]),to_jsonb(array['B2 BER, energy efficient','Private own-door access and parking','Pet-friendly','Furnished or unfurnished','Walking distance to village amenities','Mortgage coaching with Engage Financial']::text[]),'Newly refurbished, own-door apartments in the heart of Ballivor village, Co. Meath. Two and three-bed homes, B-rated and pet-friendly, with private parking and an easy commute to Dublin and the Midlands.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='clos-na-croise';
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('clos-na-croise','2-bed apartment','2 bed · Apartment',1450,null,null,0);
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('clos-na-croise','3-bed apartment','3 bed · Apartment',1850,null,null,1);

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('the-bailey','The Bailey','Naas, Co. Kildare','Kildare','House','4 bed',3,160,'A',2600,525000,10000,'3–5 years','reserved',null,null,'#F4C572','/homes/the-bailey.jpg',to_jsonb(array['/homes/the-bailey.jpg','/homes/bailey-2.jpg','/homes/bailey-3.jpg','/homes/bailey-4.jpg','/homes/bailey-5.jpg']::text[]),to_jsonb(array['A-rated energy efficiency','Four bedrooms over three floors','Utility and downstairs WC','Private rear garden and parking','Walk to Naas town centre']::text[]),'A spacious four-bed family home at The Bailey, Naas, Co. Kildare. A-rated and finished to a high standard over three floors, on the doorstep of the town and an easy commute to Dublin.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='the-bailey';

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('hazel-mews','Hazel Mews','Castletroy, Co. Limerick','Limerick','House','3-4 bed',3,115,'A',2650,365000,10000,'3–5 years','coming-soon','Only 7 remaining','Q1 2027','#C9C2F4','/homes/hazel-mews.jpg',to_jsonb(array['/homes/hazel-mews.jpg','/homes/hazel-mews-2.jpg']::text[]),to_jsonb(array['6 three-bed semi-detached homes','1 four-bed family home','BER A-rated, modern construction','6 min to University of Limerick','Customise your interior with Hapi Homes','Secure your home from €12,500']::text[]),'A collection of three and four-bed terraced and semi-detached homes in Castletroy, Limerick, just six minutes from the University of Limerick and 17 from the city. BER A-rated, with digital interior customisation through Hapi Homes. Join the waitlist to register your interest.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='hazel-mews';
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('hazel-mews','3-bed semi-detached','3 bed · House',2650,null,'6 left',0);
insert into public.home_types (home_id,name,spec,rent,option,note,sort) values ('hazel-mews','4-bed home','4 bed · House',null,null,'1 left',1);

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('castletroy-development','Castletroy Development','Castletroy, Co. Limerick','Limerick','Apartment','1-3 bed',2,95,'A',1750,320000,10000,'3–5 years','coming-soon',null,'Q4 2027','#9FE1CB','/homes/castletroy-development.jpg',to_jsonb(array['/homes/castletroy-development.jpg','/homes/castletroy-2.jpg','/homes/castletroy-3.jpg','/homes/castletroy-4.jpg']::text[]),to_jsonb(array['One, two and three-bed homes','Available Q4 2027','Beside the University of Limerick','A-rated, energy efficient','Excellent transport links']::text[]),'Our new Castletroy development brings one, two and three-bed homes to one of Limerick''s most connected suburbs, beside the University of Limerick. Available Q4 2027, join the waitlist to be first to hear.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='castletroy-development';

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('cushina-avenue','Cushina Avenue','Portarlington, Co. Laois','Laois','House','3 bed',2,104,'A',1500,315000,10000,'3–5 years','coming-soon',null,null,'#F4C572','/homes/cushina-avenue.jpg',to_jsonb(array['/homes/cushina-avenue.jpg','/homes/cushina-2.jpg','/homes/cushina-3.jpg','/homes/cushina-4.jpg','/homes/cushina-5.jpg','/homes/cushina-6.jpg','/homes/cushina-7.jpg']::text[]),to_jsonb(array['A-rated, energy efficient','Three-bed semi-detached homes','Private gardens and parking','Walk to Portarlington town','On the Dublin commuter rail line']::text[]),'Three-bed A-rated family homes at Cushina Avenue, Dunkeel''s new development in Portarlington, Co. Laois, within easy reach of the town and the Dublin commuter rail line. Join the waitlist to register your interest.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='cushina-avenue';

insert into public.homes (id,name,town,county,property_type,beds,baths,size_sqm,ber,monthly,price,setup_fee,term,status,remaining,available_from,tone,photo,gallery,features,blurb) values ('kylemore','Kylemore','Killiney, Co. Dublin','Dublin','House','4 bed',2,130,'A',5500,925000,10000,'3–5 years','sold',null,null,'#B5D4F4','/homes/kylemore.jpg',to_jsonb(array['/homes/kylemore.jpg','/homes/kylemore-2.jpg','/homes/kylemore-3.jpg','/homes/kylemore-4.jpg','/homes/kylemore-5.jpg']::text[]),to_jsonb(array['A-rated energy efficiency','Four bedrooms over three floors','Minutes from Killiney beach and DART','High-specification finish','Marlet Property Group development']::text[]),'A four-bed family home at Kylemore, Marlet''s exclusive development on Church Road, Killiney, minutes from the beach and the DART, with easy access to the M50.')
on conflict (id) do update set name=excluded.name,town=excluded.town,county=excluded.county,property_type=excluded.property_type,beds=excluded.beds,baths=excluded.baths,size_sqm=excluded.size_sqm,ber=excluded.ber,monthly=excluded.monthly,price=excluded.price,setup_fee=excluded.setup_fee,term=excluded.term,status=excluded.status,remaining=excluded.remaining,available_from=excluded.available_from,tone=excluded.tone,photo=excluded.photo,gallery=excluded.gallery,features=excluded.features,blurb=excluded.blurb;
delete from public.home_types where home_id='kylemore';

commit;
