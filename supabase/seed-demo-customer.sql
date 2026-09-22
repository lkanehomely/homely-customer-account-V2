-- ============================================================================
-- Demo CUSTOMER account for investor demos. Populates a rich, "moved-in"
-- journey (assigned home, plan, payments, accepted documents, a welcome
-- message) so the applicant/customer account shows a complete story.
--
-- PREREQUISITE: create the auth user first — Supabase → Authentication → Users →
-- Add user: email demo@ownhomely.com, set a password, tick Auto Confirm. The
-- signup trigger creates the profiles + customer_lifecycle rows; this script
-- fills them in. Keyed on the email, so run it AFTER the user exists. Idempotent.
-- ============================================================================

-- Convenience: the demo user's id.
-- (Every statement below resolves it from the email.)

-- 1) Profile details
update public.profiles set
  first_name = 'Sarah', last_name = 'Ryan', phone = '+353 87 555 0142',
  address_line1 = '12 Clós na Croise', address_city = 'Ballivor', address_county = 'Meath', eircode = 'A82 X1Y2',
  home_preference = 'available', income = 74000, member_since = '2025-06-01'
where email = 'demo@ownhomely.com';

-- 2) Lifecycle — moved in, matched to Clós na Croise
insert into public.customer_lifecycle (profile_id, stage, assigned_home_id, move_in_date)
select id, 'moved-in', 'clos-na-croise', '2025-11-15' from auth.users where email = 'demo@ownhomely.com'
on conflict (profile_id) do update set stage = excluded.stage, assigned_home_id = excluded.assigned_home_id, move_in_date = excluded.move_in_date;

-- 3) Plan / agreement
insert into public.plans (profile_id, rent, option_amount, term_months, est_value, start_date, option_to_buy)
select id, 1850, 350, 36, 312000, '2025-11-15', '2028-11-15' from auth.users where email = 'demo@ownhomely.com'
on conflict (profile_id) do update set rent = excluded.rent, option_amount = excluded.option_amount,
  term_months = excluded.term_months, est_value = excluded.est_value, start_date = excluded.start_date, option_to_buy = excluded.option_to_buy;

-- 4) Payments ledger (rent + option; a few paid, next scheduled)
delete from public.payments where profile_id = (select id from auth.users where email = 'demo@ownhomely.com');
insert into public.payments (profile_id, due_date, amount, kind, status)
select u.id, x.due_date, x.amount, x.kind::payment_kind, x.status::payment_state
from auth.users u, (values
  ('2026-07-01'::date, 1850, 'rent',   'paid'),
  ('2026-07-01'::date, 350,  'option', 'paid'),
  ('2026-08-01'::date, 1850, 'rent',   'paid'),
  ('2026-08-01'::date, 350,  'option', 'paid'),
  ('2026-09-01'::date, 1850, 'rent',   'paid'),
  ('2026-09-01'::date, 350,  'option', 'paid'),
  ('2026-10-01'::date, 1850, 'rent',   'scheduled'),
  ('2026-10-01'::date, 350,  'option', 'scheduled')
) as x(due_date, amount, kind, status)
where u.email = 'demo@ownhomely.com';

-- 5) Documents — mark the checklist accepted so the account reads complete
delete from public.document_status where profile_id = (select id from auth.users where email = 'demo@ownhomely.com');
insert into public.document_status (profile_id, item_id, status)
select u.id, item, 'accepted'::doc_state
from auth.users u, unnest(array[
  'employment','passport','pps','rtw','payslips','eds','bank','ccr','assets','funds','solicitor','dependents','statement','commitments','history'
]) as item
where u.email = 'demo@ownhomely.com';

-- 6) A welcome message from the advisor
delete from public.messages where profile_id = (select id from auth.users where email = 'demo@ownhomely.com');
insert into public.messages (profile_id, sender, body, created_at)
select id, 'advisor', 'Welcome to your Homely account, Sarah! You''re all moved in at Clós na Croise. Your documents are approved and your first payments are showing below — shout if you need anything.', now() - interval '3 days'
from auth.users where email = 'demo@ownhomely.com';

-- Verify:
select p.first_name, p.last_name, cl.stage, cl.assigned_home_id,
       (select count(*) from public.document_status d where d.profile_id = p.id and d.status = 'accepted') as docs_accepted,
       (select count(*) from public.payments pay where pay.profile_id = p.id) as payments
from public.profiles p
join public.customer_lifecycle cl on cl.profile_id = p.id
where p.email = 'demo@ownhomely.com';
