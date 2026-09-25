-- ============================================================================
-- Seed the partner portal with a rent-to-own portfolio (Clorte Capital).
-- Run AFTER 0009 + 0010, in the Supabase SQL Editor. Idempotent (fixed UUIDs +
-- upserts). Maps to the real seeded homes: clos-na-croise, the-bailey,
-- hazel-mews, riverside-manor.
--
-- Then create the partner login (Admin → Partners → Add partner, or Auth →
-- Users) for ronan@clorte.ie and run supabase/grant-partner.sql.
-- ============================================================================

-- ── Partner (with company/contact details) ──────────────────────────────────
insert into public.partners (id, name, type, contact, email, company, company_reg, address, phone, since, relationship_manager, rm_email)
values ('11111111-1111-1111-1111-111111111111', 'Clorte Capital', 'development', 'Rónán Clorte', 'ronan@clorte.ie',
        'Clorte Capital Partners Ltd', 'IE 678421', '14 Fitzwilliam Square, Dublin 2, D02 XY45', '+353 1 442 8890',
        '2025-03-01', 'Fiona McElroy', 'fiona@ownhomely.com')
on conflict (id) do update set
  name = excluded.name, type = excluded.type, contact = excluded.contact, email = excluded.email,
  company = excluded.company, company_reg = excluded.company_reg, address = excluded.address, phone = excluded.phone,
  relationship_manager = excluded.relationship_manager, rm_email = excluded.rm_email;

-- ── partner_properties (rent-to-own economics + occupier) ────────────────────
insert into public.partner_properties
  (id, partner_id, home_id, occupancy_status, occupier_name, monthly_rent, monthly_option_fee, upfront_payment,
   income_to_date, expected_income, current_value, projected_value, yield_pct, term_months, start_date, loan_amount)
values
  ('22222222-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'clos-na-croise',  'occupied',  'Niamh Byrne',       1850, 350, 12000, 34200, 117600, 312000, 360000, 7.4, 48, '2025-11-01', 195000),
  ('22222222-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'the-bailey',       'purchased', 'Sarah & Tom Kelly', 2600, 400, 15000, 108000, 108000, 525000, 525000, 6.8, 30, '2024-06-01', 0),
  ('22222222-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'hazel-mews',       'reserved',  'Liam Walsh',        1650, 300, 10000, 10000, 80200, 268000, 300000, 8.1, 36, '2027-02-01', 175000),
  ('22222222-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'riverside-manor',  'occupied',  'Aoife & Mark Doyle', 1800, 350, 11000, 23650, 103200, 298000, 335000, 7.0, 48, '2025-09-01', 190000)
on conflict (partner_id, home_id) do update set
  occupancy_status = excluded.occupancy_status, occupier_name = excluded.occupier_name,
  monthly_rent = excluded.monthly_rent, monthly_option_fee = excluded.monthly_option_fee, upfront_payment = excluded.upfront_payment,
  income_to_date = excluded.income_to_date, expected_income = excluded.expected_income,
  current_value = excluded.current_value, projected_value = excluded.projected_value, yield_pct = excluded.yield_pct,
  term_months = excluded.term_months, start_date = excluded.start_date, loan_amount = excluded.loan_amount;

-- ── Milestones (mtype: tenancy | move-in | valuation | option | purchase) ────
delete from public.partner_milestones where partner_property_id in
  ('22222222-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000003','22222222-0000-0000-0000-000000000004');

insert into public.partner_milestones (partner_property_id, label, due_date, status, mtype, sort) values
  ('22222222-0000-0000-0000-000000000001', 'Tenancy commenced',              '2025-11-01', 'done',        'tenancy',   0),
  ('22222222-0000-0000-0000-000000000001', 'Occupier moved in',              '2025-11-15', 'done',        'move-in',   1),
  ('22222222-0000-0000-0000-000000000001', 'Year-1 valuation',               '2026-11-01', 'upcoming',    'valuation', 2),
  ('22222222-0000-0000-0000-000000000001', 'Purchase-option window opens',   '2028-05-01', 'upcoming',    'option',    3),
  ('22222222-0000-0000-0000-000000000001', 'Target purchase',                '2029-11-01', 'upcoming',    'purchase',  4),
  ('22222222-0000-0000-0000-000000000002', 'Tenancy commenced',              '2024-06-01', 'done',        'tenancy',   0),
  ('22222222-0000-0000-0000-000000000002', 'Occupier moved in',              '2024-06-20', 'done',        'move-in',   1),
  ('22222222-0000-0000-0000-000000000002', 'Pre-purchase valuation',         '2026-06-01', 'done',        'valuation', 2),
  ('22222222-0000-0000-0000-000000000002', 'Purchase option exercised',      '2026-08-30', 'done',        'purchase',  3),
  ('22222222-0000-0000-0000-000000000003', 'Reservation & upfront payment',  '2026-09-05', 'done',        'tenancy',   0),
  ('22222222-0000-0000-0000-000000000003', 'Scheduled move-in',              '2027-02-01', 'upcoming',    'move-in',   1),
  ('22222222-0000-0000-0000-000000000003', 'Year-1 valuation',               '2028-02-01', 'upcoming',    'valuation', 2),
  ('22222222-0000-0000-0000-000000000003', 'Target purchase',                '2030-02-01', 'upcoming',    'purchase',  3),
  ('22222222-0000-0000-0000-000000000004', 'Tenancy commenced', '2025-09-01', 'done',     'tenancy',   0),
  ('22222222-0000-0000-0000-000000000004', 'Occupier moved in', '2025-09-20', 'done',     'move-in',   1),
  ('22222222-0000-0000-0000-000000000004', 'Year-1 valuation',  '2026-09-01', 'done',     'valuation', 2),
  ('22222222-0000-0000-0000-000000000004', 'Target purchase',   '2029-09-01', 'upcoming', 'purchase',  3);

-- ── Payment schedule (contracted rent + option). kind is unused by the app;
--    'distribution' is just a valid enum value. status: paid | due | scheduled.
delete from public.partner_payments where partner_property_id in
  ('22222222-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000003','22222222-0000-0000-0000-000000000004');

insert into public.partner_payments (partner_property_id, label, due_date, amount, kind, status) values
  -- Clós na Croise (occupied) — €2,200/mo
  ('22222222-0000-0000-0000-000000000001', 'Monthly rent + option — June 2026',      '2026-06-01', 2200, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Monthly rent + option — July 2026',      '2026-07-01', 2200, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Monthly rent + option — August 2026',    '2026-08-01', 2200, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Monthly rent + option — September 2026', '2026-09-01', 2200, 'distribution', 'due'),
  ('22222222-0000-0000-0000-000000000001', 'Monthly rent + option — October 2026',   '2026-10-01', 2200, 'distribution', 'scheduled'),
  ('22222222-0000-0000-0000-000000000001', 'Monthly rent + option — November 2026',  '2026-11-01', 2200, 'distribution', 'scheduled'),
  -- The Bailey (purchased — income ceased at completion) — €3,000/mo
  ('22222222-0000-0000-0000-000000000002', 'Monthly rent + option — May 2026',       '2026-05-01', 3000, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Monthly rent + option — June 2026',      '2026-06-01', 3000, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Monthly rent + option — July 2026',      '2026-07-01', 3000, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Monthly rent + option — August 2026',    '2026-08-01', 3000, 'distribution', 'paid'),
  -- Hazel Mews (reserved, move-in Feb 2027) — first receipts scheduled
  ('22222222-0000-0000-0000-000000000003', 'Monthly rent + option — February 2027',  '2027-02-01', 1950, 'distribution', 'scheduled'),
  ('22222222-0000-0000-0000-000000000003', 'Monthly rent + option — March 2027',     '2027-03-01', 1950, 'distribution', 'scheduled'),
  -- Riverside Manor (occupied) — €2,150/mo
  ('22222222-0000-0000-0000-000000000004', 'Monthly rent + option — June 2026',      '2026-06-01', 2150, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000004', 'Monthly rent + option — July 2026',      '2026-07-01', 2150, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000004', 'Monthly rent + option — August 2026',    '2026-08-01', 2150, 'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000004', 'Monthly rent + option — September 2026', '2026-09-01', 2150, 'distribution', 'due'),
  ('22222222-0000-0000-0000-000000000004', 'Monthly rent + option — October 2026',   '2026-10-01', 2150, 'distribution', 'scheduled');

-- ── Documents (5 categories; portfolio-wide + per property) ──────────────────
delete from public.partner_documents where partner_id = '11111111-1111-1111-1111-111111111111';

insert into public.partner_documents (partner_id, home_id, title, category, doc_date, size) values
  ('11111111-1111-1111-1111-111111111111', null,             'Homely Platform Services Agreement — Clorte Capital', 'Homely Platform Services Agreements', '2025-03-01', '1.4 MB'),
  ('11111111-1111-1111-1111-111111111111', null,             'Master Side Letter — Portfolio Terms',                'Side Letters',                        '2025-03-01', '620 KB'),
  ('11111111-1111-1111-1111-111111111111', null,             'Q3 2026 Portfolio Report',                            'Other documents',                     '2026-09-30', '3.4 MB'),
  ('11111111-1111-1111-1111-111111111111', 'clos-na-croise', 'Tenancy Agreement — Clós na Croise',                  'Tenancy Agreements',                  '2025-11-01', '2.1 MB'),
  ('11111111-1111-1111-1111-111111111111', 'clos-na-croise', 'Purchase Option Agreement — Clós na Croise',          'Purchase Option Agreements',          '2025-11-01', '1.8 MB'),
  ('11111111-1111-1111-1111-111111111111', 'clos-na-croise', 'Side Letter — Clós na Croise',                        'Side Letters',                        '2026-07-12', '540 KB'),
  ('11111111-1111-1111-1111-111111111111', 'the-bailey',     'Tenancy Agreement — The Bailey',                      'Tenancy Agreements',                  '2024-06-01', '2.0 MB'),
  ('11111111-1111-1111-1111-111111111111', 'the-bailey',     'Purchase Option Agreement — The Bailey',              'Purchase Option Agreements',          '2024-06-01', '1.9 MB'),
  ('11111111-1111-1111-1111-111111111111', 'the-bailey',     'Completion Statement — The Bailey',                   'Other documents',                     '2026-08-30', '410 KB'),
  ('11111111-1111-1111-1111-111111111111', 'hazel-mews',     'Reservation & Option Agreement — Hazel Mews',         'Purchase Option Agreements',          '2026-09-05', '1.7 MB'),
  ('11111111-1111-1111-1111-111111111111', 'hazel-mews',     'Tenancy Agreement (draft) — Hazel Mews',              'Tenancy Agreements',                  '2026-09-05', '1.6 MB');

-- Verify:
select p.name, count(distinct pp.home_id) as properties,
       sum(pp.current_value) as portfolio_value, sum(pp.income_to_date) as income_to_date
from public.partners p left join public.partner_properties pp on pp.partner_id = p.id
group by p.name;
