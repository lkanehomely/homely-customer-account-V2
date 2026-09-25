-- ── Reduce live demo data to 1 demo partner + 1 demo customer ────────────────
-- Going live: keep only Clorte Capital (partner) and Sarah Ryan (customer,
-- demo@ownhomely.com). This removes the extra sample partners seeded by
-- supabase/seed-test-partners.sql (Ashford, Tamzin) and their assignments/docs.
-- Real partners/customers who sign up are untouched. Run once on the live project.
--
-- NOTE: do NOT run supabase/seed-test-partners.sql on the live project (it
-- recreates these). seed-partners.sql (Clorte) + seed-demo-customer.sql (Sarah)
-- are the two demo records to keep.

delete from public.partner_documents
where partner_id in (select id from public.partners
  where name in ('Ashford Capital Partners', 'Tamzin Property Partners'));

delete from public.partner_properties
where partner_id in (select id from public.partners
  where name in ('Ashford Capital Partners', 'Tamzin Property Partners'));

delete from public.partners
where name in ('Ashford Capital Partners', 'Tamzin Property Partners');

-- The auth users for grace@ashford.ie / aine@tamzin.ie (if created) can't reach
-- the portal without a partners row, so they're harmless; delete them from
-- Authentication → Users manually if you want them gone.
