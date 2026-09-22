-- ============================================================================
-- Repair mojibake introduced when the seed files were pasted into the SQL
-- editor (accented characters + em dashes got mangled). Uses ASCII-only Unicode
-- escapes (U&'...\XXXX...') so this script itself is paste-proof. Idempotent.
--   ó = \00F3  á = \00E1  í = \00ED  Á = \00C1  Ó = \00D3
-- Em dashes in titles are replaced with a plain " - " (house style: no em dashes).
-- ============================================================================

-- ── Names ────────────────────────────────────────────────────────────────────
update public.partners set contact = U&'R\00F3n\00E1n Clorte'  where lower(email) = 'ronan@clorte.ie';
update public.partners set contact = U&'\00C1ine Tamzin'        where lower(email) = 'aine@tamzin.ie';
update public.partner_properties set occupier_name = U&'D\00E1ith\00ED \00D3 Ceallaigh' where home_id = 'castletroy-development';

-- Demo customer address (seeded with a fada).
update public.profiles set address_line1 = U&'12 Cl\00F3s na Croise' where lower(email) = 'demo@ownhomely.com';

-- Owner's header display name (from auth metadata).
update auth.users
set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('first_name', U&'R\00F3n\00E1n', 'last_name', 'Clorte')
where lower(email) = 'ronan@clorte.ie';

-- ── Document titles (re-set cleanly: fadas restored, em dash → " - ") ────────
do $$
declare clorte uuid; ashford uuid; tamzin uuid;
begin
  select id into clorte  from public.partners where lower(email) = 'ronan@clorte.ie';
  select id into ashford from public.partners where lower(email) = 'grace@ashford.ie';
  select id into tamzin  from public.partners where lower(email) = 'aine@tamzin.ie';

  -- Clorte
  update public.partner_documents set title = 'Homely Platform Services Agreement - Clorte Capital' where partner_id = clorte and home_id is null and category = 'Homely Platform Services Agreements';
  update public.partner_documents set title = 'Master Side Letter - Portfolio Terms'                 where partner_id = clorte and home_id is null and category = 'Side Letters';
  update public.partner_documents set title = 'Q3 2026 Portfolio Report'                             where partner_id = clorte and home_id is null and category = 'Other documents';
  update public.partner_documents set title = U&'Tenancy Agreement - Cl\00F3s na Croise'             where home_id = 'clos-na-croise' and category = 'Tenancy Agreements';
  update public.partner_documents set title = U&'Purchase Option Agreement - Cl\00F3s na Croise'     where home_id = 'clos-na-croise' and category = 'Purchase Option Agreements';
  update public.partner_documents set title = U&'Side Letter - Cl\00F3s na Croise'                   where home_id = 'clos-na-croise' and category = 'Side Letters';
  update public.partner_documents set title = 'Tenancy Agreement - The Bailey'                       where home_id = 'the-bailey' and category = 'Tenancy Agreements';
  update public.partner_documents set title = 'Purchase Option Agreement - The Bailey'               where home_id = 'the-bailey' and category = 'Purchase Option Agreements';
  update public.partner_documents set title = 'Completion Statement - The Bailey'                    where home_id = 'the-bailey' and category = 'Other documents';
  update public.partner_documents set title = 'Reservation & Option Agreement - Hazel Mews'          where home_id = 'hazel-mews' and category = 'Purchase Option Agreements';
  update public.partner_documents set title = 'Tenancy Agreement (draft) - Hazel Mews'               where home_id = 'hazel-mews' and category = 'Tenancy Agreements';
  -- Ashford / Tamzin
  update public.partner_documents set title = 'Homely Platform Services Agreement - Ashford'         where partner_id = ashford and home_id is null;
  update public.partner_documents set title = 'Tenancy Agreement - Castletroy'                       where partner_id = ashford and home_id = 'castletroy-development' and category = 'Tenancy Agreements';
  update public.partner_documents set title = 'Homely Platform Services Agreement - Tamzin'          where partner_id = tamzin and home_id is null;
  update public.partner_documents set title = 'Purchase Option Agreement - Kylemore'                 where partner_id = tamzin and home_id = 'kylemore' and category = 'Purchase Option Agreements';
end $$;

-- Verify (should read cleanly):
select contact from public.partners order by contact;
select title from public.partner_documents order by title;
