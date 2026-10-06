# Willowtide Ltd — go-live runbook

First live partner on the portal. Three let properties. Andrew Lynch + Richie
Carroll both get access to the Willowtide view at `/partner`, each with their
own login + audit trail, while keeping their staff access to `/admin`.

---

## 1. Apply the schema + seed

In the live Supabase SQL Editor (or `supabase db push`), apply **in order**:

1. `0020_willowtide_ltd.sql` — creates the 3 homes, the Willowtide Ltd row,
   and the 3 `partner_properties` links. Idempotent.
2. `0021_partner_members.sql` — adds the `partner_members` table and extends
   RLS so multiple auth users can see the same partner. Idempotent.

What `0020` creates:
- 3 `homes` rows: Kylemore Wood (Killiney), 12 Cushina Avenue (Portarlington),
  25 The Bailey (Naas). All `status='sold' + placeholder=true` so they stay
  off the public listing and customer /account/homes browser.
- 1 `partners` row: Willowtide Ltd, type `investor`.
- 3 `partner_properties` rows with occupier names + `occupancy_status='occupied'`.

Not filled by the migration (left to `/admin`):
- rent / option / upfront / expected income / current value / loan amount
- beds / baths / BER / size / photos
- start_date / term_months (defaults to 36)

---

## 2. Add Andrew + Richie as members of Willowtide

Both already have auth users (they're on `/admin` today). You need their uuids.

In the SQL Editor:

```sql
-- 1. Grab the uuids (make a note of what each one is):
select id, email from auth.users
 where email in ('Andrew@ownhomely.com', 'Richie@ownhomely.com');

-- 2. Link both of them to Willowtide as admins:
insert into public.partner_members (partner_id, auth_user_id, name, email, role)
select p.id, u.id, u.raw_user_meta_data->>'full_name', u.email, 'admin'
  from public.partners p
  join auth.users u on u.email in ('Andrew@ownhomely.com', 'Richie@ownhomely.com')
 where p.name = 'Willowtide Ltd'
on conflict (partner_id, auth_user_id) do nothing;
```

That's it — their existing staff role stays, and now they also map to Willowtide
via `partner_members`. The facade's `getPartnerContext()` tries the primary
`partners.auth_user_id` first (empty for Willowtide) and falls back to a
`partner_members` lookup — either path lands them on the Willowtide view.

---

## 3. Verify

1. Sign in as `Andrew@ownhomely.com`.
2. Visit `/partner` — should land on the Willowtide overview, showing 3
   properties with zero values (rent + value fields are still NULL).
3. The attention strip should be empty (no scheduled payments yet).
4. Repeat as `Richie@ownhomely.com` — same view, same portfolio.
5. Both can still visit `/admin` as staff — unchanged.

Troubleshooting: if either lands on the demo portfolio instead of Willowtide,
re-check `partner_members` has their row — `select * from partner_members
where email in ('Andrew@ownhomely.com', 'Richie@ownhomely.com')`.

---

## 4. Fill in the real economics

Sign in as yourself (staff). Then:

**For each of the 3 homes** — `/admin/properties/<id>`:
- beds, baths, size (m²), BER, property type
- photo (upload or paste URL)
- any other metadata that'll appear in the P&L / data room

**For each partner_property** — `/admin/partners/<Willowtide's id>` →
Programme assignment on each home:
- Monthly rent + monthly option fee + upfront payment
- Current value + loan amount + expected income + yield %
- Start date + term months

Everything you enter here immediately rolls through the overview KPIs, the
P&L statement, the "Needs your attention" strip and the schedule.

---

## 5. Future partners

Repeat the pattern:

1. Add a `partners` row (name, type, company, contact, email) — no
   `auth_user_id` needed on `partners` itself.
2. For each person who should access the portal, add a `partner_members` row
   pointing at their existing (or new) `auth.users` id.
3. If someone needs partner access without staff access, create their auth
   user with no `app_metadata.role` set.

Richie & Andrew's model is now the default — multi-user partner access via
`partner_members`. The Team Members UI on `/partner/account` currently writes
to localStorage; a follow-up will wire it to this table so a partner can
invite colleagues without a staff round-trip.

---

## Rollback

```sql
delete from public.partner_members where partner_id in (select id from public.partners where name = 'Willowtide Ltd');
delete from public.partner_properties where partner_id in (select id from public.partners where name = 'Willowtide Ltd');
delete from public.partners where name = 'Willowtide Ltd';
delete from public.homes where id in ('kylemore-wood-killiney', '12-cushina-ave-portarlington', '25-the-bailey-naas');
-- Andrew & Richie's auth.users rows are kept (they're still staff).
```
