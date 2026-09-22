-- ============================================================================
-- Seed the partner portal with a real portfolio (Clorte Capital).
-- Run AFTER 0009_partners.sql, in the Supabase SQL Editor. Idempotent — uses
-- fixed UUIDs + upserts, so re-running updates in place. Maps to the real seeded
-- homes: clos-na-croise, the-bailey, hazel-mews.
--
-- After seeding, link the partner's login: create the auth user (Admin →
-- Partners → Add partner, or Auth → Users) for ronan@clorte.ie, then run
-- supabase/grant-partner.sql to set the partner role + link auth_user_id.
-- ============================================================================

-- ── Partner ──────────────────────────────────────────────────────────────────
insert into public.partners (id, name, type, contact, email, since, relationship_manager, rm_email)
values ('11111111-1111-1111-1111-111111111111', 'Clorte Capital', 'capital', 'Rónán Clorte',
        'ronan@clorte.ie', '2025-03-01', 'Fiona McElroy', 'fiona@ownhomely.com')
on conflict (id) do update set
  name = excluded.name, type = excluded.type, contact = excluded.contact,
  email = excluded.email, relationship_manager = excluded.relationship_manager, rm_email = excluded.rm_email;

-- ── partner_properties (capital terms + applicant snapshot) ──────────────────
insert into public.partner_properties
  (id, partner_id, home_id, committed, deployed, ownership_pct, projected_yield_pct, term_months,
   entry_value, current_value, gdv, units, units_sold, build_status,
   applicant_name, applicant_stage, applicant_progress, applicant_move_in)
values
  ('22222222-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'clos-na-croise',
   2400000, 1680000, 45, 7.4, 36, 3100000, 3460000, 4200000, 12, 7, 'in-construction',
   'Niamh Byrne', 'approved', 62, '2026-11-15'),
  ('22222222-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'the-bailey',
   3150000, 3150000, 38, 6.8, 48, 5050000, 5620000, 6100000, 18, 18, 'handed-over',
   'Sarah & Tom Kelly', 'moved-in', 100, '2025-11-01'),
  ('22222222-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'hazel-mews',
   1600000, 1040000, 50, 8.1, 30, 2050000, 2180000, 2640000, 8, 3, 'fit-out',
   'Liam Walsh', 'approved', 48, '2027-02-01')
on conflict (partner_id, home_id) do update set
  committed = excluded.committed, deployed = excluded.deployed, ownership_pct = excluded.ownership_pct,
  projected_yield_pct = excluded.projected_yield_pct, term_months = excluded.term_months,
  entry_value = excluded.entry_value, current_value = excluded.current_value, gdv = excluded.gdv,
  units = excluded.units, units_sold = excluded.units_sold, build_status = excluded.build_status,
  applicant_name = excluded.applicant_name, applicant_stage = excluded.applicant_stage,
  applicant_progress = excluded.applicant_progress, applicant_move_in = excluded.applicant_move_in;

-- ── Milestones (replace per property so re-runs stay clean) ──────────────────
delete from public.partner_milestones where partner_property_id in
  ('22222222-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000003');

insert into public.partner_milestones (partner_property_id, label, due_date, status, sort) values
  -- Clós na Croise
  ('22222222-0000-0000-0000-000000000001', 'Land acquired & JV signed',   '2025-04-10', 'done', 0),
  ('22222222-0000-0000-0000-000000000001', 'Planning granted',            '2025-08-22', 'done', 1),
  ('22222222-0000-0000-0000-000000000001', 'Enabling works & foundations','2026-01-30', 'done', 2),
  ('22222222-0000-0000-0000-000000000001', 'Superstructure & envelope',   '2026-07-15', 'done', 3),
  ('22222222-0000-0000-0000-000000000001', 'First fix & services',        '2026-10-30', 'in-progress', 4),
  ('22222222-0000-0000-0000-000000000001', 'Fit-out & snagging',          '2027-01-20', 'upcoming', 5),
  ('22222222-0000-0000-0000-000000000001', 'Handover to applicants',      '2027-03-01', 'upcoming', 6),
  -- The Bailey
  ('22222222-0000-0000-0000-000000000002', 'Land acquired & JV signed',   '2024-02-01', 'done', 0),
  ('22222222-0000-0000-0000-000000000002', 'Planning granted',            '2024-05-18', 'done', 1),
  ('22222222-0000-0000-0000-000000000002', 'Construction complete',       '2025-08-30', 'done', 2),
  ('22222222-0000-0000-0000-000000000002', 'Handover to applicants',      '2025-11-01', 'done', 3),
  ('22222222-0000-0000-0000-000000000002', 'Stabilised & tenanted',       '2026-01-15', 'done', 4),
  -- Hazel Mews
  ('22222222-0000-0000-0000-000000000003', 'Land acquired & JV signed',   '2025-06-01', 'done', 0),
  ('22222222-0000-0000-0000-000000000003', 'Planning granted',            '2025-11-10', 'done', 1),
  ('22222222-0000-0000-0000-000000000003', 'Foundations & superstructure','2026-06-01', 'done', 2),
  ('22222222-0000-0000-0000-000000000003', 'Fit-out & M&E',               '2026-11-30', 'in-progress', 3),
  ('22222222-0000-0000-0000-000000000003', 'Snagging & BER certification','2027-01-15', 'upcoming', 4),
  ('22222222-0000-0000-0000-000000000003', 'Handover to applicants',      '2027-02-15', 'upcoming', 5);

-- ── Payments (drawdowns + distributions) ─────────────────────────────────────
delete from public.partner_payments where partner_property_id in
  ('22222222-0000-0000-0000-000000000001','22222222-0000-0000-0000-000000000002','22222222-0000-0000-0000-000000000003');

insert into public.partner_payments (partner_property_id, label, due_date, amount, kind, status) values
  -- Clós na Croise
  ('22222222-0000-0000-0000-000000000001', 'Initial capital drawdown',   '2025-04-15', 720000, 'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Construction drawdown 1',    '2025-10-01', 480000, 'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Construction drawdown 2',    '2026-04-01', 480000, 'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Q2 rental distribution',     '2026-06-30', 28400,  'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000001', 'Q3 rental distribution',     '2026-09-30', 31200,  'distribution', 'due'),
  ('22222222-0000-0000-0000-000000000001', 'Construction drawdown 3',    '2026-12-15', 360000, 'drawdown', 'scheduled'),
  -- The Bailey
  ('22222222-0000-0000-0000-000000000002', 'Initial capital drawdown',   '2024-02-10', 1575000,'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Construction drawdown',      '2024-09-01', 1575000,'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Q1 rental distribution',     '2026-03-31', 44600,  'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Q2 rental distribution',     '2026-06-30', 45100,  'distribution', 'paid'),
  ('22222222-0000-0000-0000-000000000002', 'Q3 rental distribution',     '2026-09-30', 45900,  'distribution', 'due'),
  -- Hazel Mews
  ('22222222-0000-0000-0000-000000000003', 'Initial capital drawdown',   '2025-06-10', 520000, 'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000003', 'Construction drawdown 1',    '2026-01-15', 520000, 'drawdown', 'paid'),
  ('22222222-0000-0000-0000-000000000003', 'Construction drawdown 2',    '2026-11-01', 340000, 'drawdown', 'scheduled'),
  ('22222222-0000-0000-0000-000000000003', 'Completion drawdown',        '2027-02-15', 220000, 'drawdown', 'scheduled');

-- ── Documents (portfolio-wide + per property) ────────────────────────────────
delete from public.partner_documents where partner_id = '11111111-1111-1111-1111-111111111111';

insert into public.partner_documents (partner_id, home_id, title, category, doc_date, size) values
  ('11111111-1111-1111-1111-111111111111', null,             'JV Partnership Agreement — Clorte Capital', 'Legal',        '2025-03-01', '1.2 MB'),
  ('11111111-1111-1111-1111-111111111111', null,             'Q3 2026 Portfolio Report',                  'Reports',      '2026-09-30', '3.4 MB'),
  ('11111111-1111-1111-1111-111111111111', 'clos-na-croise', 'Clós na Croise — Development Appraisal',    'Appraisals',   '2025-04-05', '2.1 MB'),
  ('11111111-1111-1111-1111-111111111111', 'clos-na-croise', 'Clós na Croise — Q3 Construction Update',   'Construction', '2026-09-18', '5.8 MB'),
  ('11111111-1111-1111-1111-111111111111', 'the-bailey',     'The Bailey — Handover & Stabilisation Report','Reports',    '2026-01-20', '2.7 MB'),
  ('11111111-1111-1111-1111-111111111111', 'hazel-mews',     'Hazel Mews — Fit-out Progress Pack',        'Construction', '2026-09-12', '4.3 MB');

-- Verify:
select p.name, count(distinct pp.home_id) as developments,
       sum(pp.committed) as committed
from public.partners p
left join public.partner_properties pp on pp.partner_id = p.id
group by p.name;
