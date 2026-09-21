-- Grant back-office access to the Homely team. Staff = an auth user with
-- app_metadata.role = 'staff' (what is_staff() and the /admin gate check).
--
-- PREREQUISITE: each person must already exist as an auth user. Create them in
-- the dashboard first — Authentication → Users → "Invite" (emails a set-password
-- link so they choose their own password) or "Add user" with Auto Confirm.
-- You can't flag a user who doesn't exist yet.
--
-- Safe to re-run; merges the claim in without clobbering other metadata.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"staff"}'::jsonb
where email in (
  'richie@ownhomely.com',
  'andrew@ownhomely.com',
  'lucas@ownhomely.com',
  'jennie@ownhomely.com'
);

-- Verify who has staff access:
select email, raw_app_meta_data ->> 'role' as role
from auth.users
where raw_app_meta_data ->> 'role' = 'staff'
order by email;
