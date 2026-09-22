-- ============================================================================
-- Test partners — Ashford Capital Partners & Tamzin Property Partners, each with
-- their OWN properties (different homes from Clorte Capital) so you can prove
-- multi-tenant isolation: sign in as each and confirm they see only their own
-- portfolio. Run after 0009/0010/0011 + seed-partners.sql. Idempotent.
--
-- Homes used: castletroy-development, cushina-avenue (Ashford); kylemore (Tamzin).
-- Then create auth users for grace@ashford.ie and aine@tamzin.ie and run
-- grant-partner.sql (its email list now includes them).
-- ============================================================================

-- ── Partners ─────────────────────────────────────────────────────────────────
insert into public.partners (id, name, type, contact, email, company, company_reg, address, phone, since, relationship_manager, rm_email) values
  ('55555555-5555-5555-5555-555555555555', 'Ashford Capital Partners', 'institutional', 'Grace O''Sullivan', 'grace@ashford.ie', 'Ashford Capital Partners', 'IE 551203', 'Riverside One, Sir John Rogerson''s Quay, Dublin 2', '+353 1 700 1200', '2026-01-20', 'Fiona McElroy', 'fiona@ownhomely.com'),
  ('66666666-6666-6666-6666-666666666666', 'Tamzin Property Partners', 'investor', 'Áine Tamzin', 'aine@tamzin.ie', 'Tamzin Property Partners', 'IE 490112', 'Eastgate Avenue, Little Island, Cork', '+353 21 240 5500', '2025-05-12', 'Fiona McElroy', 'fiona@ownhomely.com')
on conflict (id) do update set
  name = excluded.name, type = excluded.type, contact = excluded.contact, email = excluded.email,
  company = excluded.company, company_reg = excluded.company_reg, address = excluded.address, phone = excluded.phone,
  relationship_manager = excluded.relationship_manager, rm_email = excluded.rm_email;

-- ── partner_properties ───────────────────────────────────────────────────────
insert into public.partner_properties
  (id, partner_id, home_id, occupancy_status, occupier_name, monthly_rent, monthly_option_fee, upfront_payment,
   income_to_date, expected_income, current_value, projected_value, yield_pct, term_months, start_date, loan_amount)
values
  ('33333333-0000-0000-0000-000000000001', '55555555-5555-5555-5555-555555555555', 'castletroy-development', 'occupied', 'Dáithí Ó Ceallaigh', 1750, 300, 11000, 22000, 98400, 289000, 320000, 7.2, 48, '2026-03-01', 185000),
  ('33333333-0000-0000-0000-000000000002', '55555555-5555-5555-5555-555555555555', 'cushina-avenue',        'reserved', 'The Nolan Family',   1500, 250, 9000,  9000,  73000, 245000, 275000, 7.6, 36, '2027-01-01', 160000),
  ('44444444-0000-0000-0000-000000000001', '66666666-6666-6666-6666-666666666666', 'kylemore',              'occupied', 'Cormac Brennan',     3200, 500, 20000, 44400, 177600, 585000, 640000, 6.2, 48, '2025-08-01', 360000)
on conflict (partner_id, home_id) do update set
  occupancy_status = excluded.occupancy_status, occupier_name = excluded.occupier_name,
  monthly_rent = excluded.monthly_rent, monthly_option_fee = excluded.monthly_option_fee, upfront_payment = excluded.upfront_payment,
  income_to_date = excluded.income_to_date, expected_income = excluded.expected_income,
  current_value = excluded.current_value, projected_value = excluded.projected_value, yield_pct = excluded.yield_pct,
  term_months = excluded.term_months, start_date = excluded.start_date, loan_amount = excluded.loan_amount;

-- ── Milestones ───────────────────────────────────────────────────────────────
delete from public.partner_milestones where partner_property_id in
  ('33333333-0000-0000-0000-000000000001','33333333-0000-0000-0000-000000000002','44444444-0000-0000-0000-000000000001');

insert into public.partner_milestones (partner_property_id, label, due_date, status, mtype, sort) values
  ('33333333-0000-0000-0000-000000000001', 'Tenancy commenced',            '2026-03-01', 'done',        'tenancy',   0),
  ('33333333-0000-0000-0000-000000000001', 'Occupier moved in',            '2026-03-18', 'done',        'move-in',   1),
  ('33333333-0000-0000-0000-000000000001', 'Year-1 valuation',             '2027-03-01', 'upcoming',    'valuation', 2),
  ('33333333-0000-0000-0000-000000000002', 'Reservation & upfront payment','2026-08-20', 'done',        'tenancy',   0),
  ('33333333-0000-0000-0000-000000000002', 'Scheduled move-in',            '2027-01-01', 'upcoming',    'move-in',   1),
  ('44444444-0000-0000-0000-000000000001', 'Tenancy commenced',            '2025-08-01', 'done',        'tenancy',   0),
  ('44444444-0000-0000-0000-000000000001', 'Occupier moved in',            '2025-08-16', 'done',        'move-in',   1),
  ('44444444-0000-0000-0000-000000000001', 'Mid-term valuation',           '2027-08-01', 'upcoming',    'valuation', 2),
  ('44444444-0000-0000-0000-000000000001', 'Purchase-option window opens', '2028-08-01', 'upcoming',    'option',    3);

-- ── Payment schedule ─────────────────────────────────────────────────────────
delete from public.partner_payments where partner_property_id in
  ('33333333-0000-0000-0000-000000000001','33333333-0000-0000-0000-000000000002','44444444-0000-0000-0000-000000000001');

insert into public.partner_payments (partner_property_id, label, due_date, amount, kind, status) values
  ('33333333-0000-0000-0000-000000000001', 'Monthly rent + option — July 2026',      '2026-07-01', 2050, 'distribution', 'paid'),
  ('33333333-0000-0000-0000-000000000001', 'Monthly rent + option — August 2026',    '2026-08-01', 2050, 'distribution', 'paid'),
  ('33333333-0000-0000-0000-000000000001', 'Monthly rent + option — September 2026', '2026-09-01', 2050, 'distribution', 'due'),
  ('33333333-0000-0000-0000-000000000001', 'Monthly rent + option — October 2026',   '2026-10-01', 2050, 'distribution', 'scheduled'),
  ('44444444-0000-0000-0000-000000000001', 'Monthly rent + option — July 2026',      '2026-07-01', 3700, 'distribution', 'paid'),
  ('44444444-0000-0000-0000-000000000001', 'Monthly rent + option — August 2026',    '2026-08-01', 3700, 'distribution', 'paid'),
  ('44444444-0000-0000-0000-000000000001', 'Monthly rent + option — September 2026', '2026-09-01', 3700, 'distribution', 'due'),
  ('44444444-0000-0000-0000-000000000001', 'Monthly rent + option — October 2026',   '2026-10-01', 3700, 'distribution', 'scheduled');

-- ── Documents (metadata only; upload files via Admin → Partners) ─────────────
delete from public.partner_documents where partner_id in
  ('55555555-5555-5555-5555-555555555555','66666666-6666-6666-6666-666666666666');

insert into public.partner_documents (partner_id, home_id, title, category, doc_date, size) values
  ('55555555-5555-5555-5555-555555555555', null,                     'Homely Platform Services Agreement — Ashford', 'Homely Platform Services Agreements', '2026-01-20', '1.4 MB'),
  ('55555555-5555-5555-5555-555555555555', 'castletroy-development', 'Tenancy Agreement — Castletroy',               'Tenancy Agreements',                  '2026-03-01', '2.0 MB'),
  ('66666666-6666-6666-6666-666666666666', null,                     'Homely Platform Services Agreement — Tamzin',  'Homely Platform Services Agreements', '2025-05-12', '1.4 MB'),
  ('66666666-6666-6666-6666-666666666666', 'kylemore',               'Purchase Option Agreement — Kylemore',         'Purchase Option Agreements',          '2025-08-01', '1.9 MB');

-- Verify each partner's portfolio is separate:
select p.name, count(pp.id) as properties, coalesce(sum(pp.current_value),0) as value
from public.partners p left join public.partner_properties pp on pp.partner_id = p.id
group by p.name order by p.name;
