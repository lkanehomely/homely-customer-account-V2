-- ============================================================================
-- Willowtide Ltd — first live partner on the portal (3 let properties)
-- Idempotent. Creates (or upserts) the three homes, the partner record, and
-- the partner_properties links. Rent / option / upfront / value are left NULL
-- so the admin editor is the source of truth for those; Lucas fills them in
-- from /admin/properties and /admin/partners after the migration runs.
-- auth_user_id is left NULL — Andrew Lynch's Supabase auth user is provisioned
-- manually in the dashboard, then linked with the final update at the bottom
-- (uncomment + replace the uuid when ready).
-- ============================================================================

-- ── 1. Homes (hidden from the public listing) ────────────────────────────────
-- status = 'sold' + placeholder = true keeps these off the website and the
-- customer /account/homes browser. Minimal metadata here; enrich in /admin.
insert into public.homes (id, name, town, county, property_type, status, placeholder, tone)
values
  ('kylemore-wood-killiney',       'Kylemore Wood',       'Killiney',     'Dublin', 'house', 'sold', true, '#E6EEE8'),
  ('12-cushina-ave-portarlington', '12 Cushina Avenue',   'Portarlington','Laois',  'house', 'sold', true, '#EAEADF'),
  ('25-the-bailey-naas',           '25 The Bailey',       'Naas',         'Kildare','house', 'sold', true, '#E8E6DC')
on conflict (id) do update set
  name          = excluded.name,
  town          = excluded.town,
  county        = excluded.county,
  property_type = excluded.property_type,
  status        = excluded.status,
  placeholder   = excluded.placeholder,
  tone          = excluded.tone;

-- ── 2. Partner — Willowtide Ltd ──────────────────────────────────────────────
-- Primary contact: Andrew Lynch. Richie Carroll joins as a team member via
-- /partner/account once Andrew is signed in. auth_user_id wired post-signup.
insert into public.partners (name, type, contact, email, company, since)
values ('Willowtide Ltd', 'investor', 'Andrew Lynch', 'Andrew@ownhomely.com', 'Willowtide Ltd', current_date)
on conflict do nothing;

-- Fallback for environments where the above `on conflict do nothing` is a
-- no-op because partners has no uniqueness constraint on name: upsert by name.
update public.partners
   set type    = 'investor',
       contact = 'Andrew Lynch',
       email   = 'Andrew@ownhomely.com',
       company = 'Willowtide Ltd'
 where name = 'Willowtide Ltd';

-- ── 3. partner_properties — attach the 3 homes to Willowtide ────────────────
-- occupancy_status + occupier_name capture the let state; rent / option /
-- upfront / term / dates filled from /admin/partners/<id> once this lands.
with w as (select id from public.partners where name = 'Willowtide Ltd')
insert into public.partner_properties (partner_id, home_id, occupier_name, occupancy_status, build_status)
values
  ((select id from w), 'kylemore-wood-killiney',       'Mark & Galina Nathan', 'occupied', 'handed-over'),
  ((select id from w), '12-cushina-ave-portarlington', 'Gillian McDarby',      'occupied', 'handed-over'),
  ((select id from w), '25-the-bailey-naas',           'Brian Moore',          'occupied', 'handed-over')
on conflict (partner_id, home_id) do update set
  occupier_name    = excluded.occupier_name,
  occupancy_status = excluded.occupancy_status,
  build_status     = excluded.build_status;

-- ── 4. Link Willowtide to Andrew's auth user (after provisioning) ────────────
-- After creating andrew@ownhomely.com in Supabase Dashboard → Auth → Users,
-- copy the user's uuid and run:
--
--   update public.partners
--      set auth_user_id = '<ANDREW_AUTH_USER_UUID>'::uuid
--    where name = 'Willowtide Ltd';
--
-- Then set his app_metadata role so RLS treats him as a partner:
--
--   update auth.users
--      set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
--                              || jsonb_build_object('role', 'partner')
--    where email = 'Andrew@ownhomely.com';
