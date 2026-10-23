-- SUPERSEDED (2026-10-23) by migration 0028_partner_role_autogrant.sql, which
-- grants the 'partner' role automatically when a user is linked as a primary
-- partner or an active partner_member (and backfills everyone already linked).
-- You normally no longer need to run this by hand; kept for one-off manual fixes.
--
-- Grant partner-portal access to an investor / development partner. A partner =
-- an auth user with app_metadata.role = 'partner' (what is_partner() and the
-- /partner gate check), linked to a row in public.partners.
--
-- PREREQUISITE: the person must already exist as an auth user. Either invite
-- them from the back-office (Admin → Partners → "Add partner", which emails a
-- magic link and seeds the partners row), or create them in the dashboard
-- (Authentication → Users). You can't flag a user who doesn't exist yet.
--
-- Run 0009_partners.sql first. Safe to re-run.

-- 1) Flag the auth user as a partner (merges the claim, keeps other metadata).
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"partner"}'::jsonb
where email in (
  'alex@acmecapital.ie',         -- Acme Capital
  'grace@ashford.ie',        -- Ashford Capital Partners (test)
  'aine@tamzin.ie'           -- Tamzin Property Partners (test)
);

-- 2) Link the auth user to their partner directory row (create the row first in
--    Admin → Partners if it doesn't exist). Matches on email.
update public.partners p
set auth_user_id = u.id
from auth.users u
where lower(p.email) = lower(u.email)
  and p.auth_user_id is distinct from u.id;

-- Verify who has partner access and whether they're linked:
select u.email,
       u.raw_app_meta_data ->> 'role' as role,
       p.name as partner,
       (p.auth_user_id is not null)   as linked
from auth.users u
left join public.partners p on lower(p.email) = lower(u.email)
where u.raw_app_meta_data ->> 'role' = 'partner'
order by u.email;
