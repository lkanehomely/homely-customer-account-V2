-- ============================================================================
-- One-off: rename the live demo partner row Clorte Capital → Acme Capital.
-- Run in the Supabase SQL Editor ONLY IF the partner tables are seeded in this
-- environment (migrations 0009 + 0010 + seed-partners.sql). If the portal is
-- still falling back to the sample data in lib/data, you don't need this.
--
-- Keyed on the OLD identifying values (email / name), not the seed UUID, so it
-- works even if the live row was seeded with a different id. Idempotent: safe to
-- re-run, and a no-op once the row already reads "Acme Capital".
-- ============================================================================

-- ── 0. Preview — see exactly what will change BEFORE updating ────────────────
select id, name, contact, email, company
from public.partners
where lower(email) = 'ronan@clorte.ie' or name = 'Clorte Capital';

select title from public.partner_documents where title ilike '%clorte%';

select id, email, raw_user_meta_data->>'first_name' as first_name,
                   raw_user_meta_data->>'last_name'  as last_name
from auth.users where lower(email) = 'ronan@clorte.ie';

-- ── 1. Partner row (name, contact, email, company) ──────────────────────────
update public.partners
set name    = 'Acme Capital',
    contact = 'Alex Carter',
    email   = 'alex@acmecapital.ie',
    company = 'Acme Capital Partners Ltd'
where lower(email) = 'ronan@clorte.ie' or name = 'Clorte Capital';

-- ── 2. Portfolio-wide document title that carried the partner name ──────────
update public.partner_documents
set title = 'Homely Platform Services Agreement - Acme Capital'
where title ilike '%clorte capital%';

-- ── 3. Auth user DISPLAY NAME metadata (drives the header greeting/avatar) ──
--    This does NOT change the login email. See the note at the bottom.
update auth.users
set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
                         || jsonb_build_object('first_name', 'Alex', 'last_name', 'Carter')
where lower(email) = 'ronan@clorte.ie';

-- ── 4. Verify — should now read cleanly, no "Clorte" / "Rónán" anywhere ─────
select name, contact, email, company from public.partners where name = 'Acme Capital';
select title from public.partner_documents where title ilike '%acme%';
select email, raw_user_meta_data->>'first_name' as first_name,
              raw_user_meta_data->>'last_name'  as last_name
from auth.users where lower(email) = 'ronan@clorte.ie';

-- ── OPTIONAL (decide separately) ─────────────────────────────────────────────
-- The partner's LOGIN email is still ronan@clorte.ie. Changing a login email is
-- a credential change (may require re-confirmation / can affect sign-in), so it
-- is left out above. If you do want it changed, do it via Supabase Auth → Users
-- (or the Admin API) rather than a raw UPDATE, so the change is handled safely:
--
--   update auth.users set email = 'alex@acmecapital.ie'
--   where lower(email) = 'ronan@clorte.ie';   -- ⚠ only if you understand the impact
