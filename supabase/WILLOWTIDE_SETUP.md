# Willowtide Ltd — go-live runbook

First live partner on the portal. Three let properties, Andrew Lynch as primary
contact, Richie Carroll joins as a team member after Andrew is signed in.

---

## 1. Apply the schema + seed

Run `0020_willowtide_ltd.sql` against the live Supabase project (Supabase
Dashboard → SQL Editor → paste → Run, **or** `supabase db push` if you have the
CLI wired). The migration is idempotent — safe to re-run.

What it creates:
- 3 `homes` rows: Kylemore Wood (Killiney), 12 Cushina Avenue (Portarlington),
  25 The Bailey (Naas). All set to `status = 'sold'` and `placeholder = true`
  so they stay off the public listing + customer /account/homes browser.
- 1 `partners` row: Willowtide Ltd, type `investor`, contact Andrew Lynch,
  email Andrew@ownhomely.com.
- 3 `partner_properties` rows linking the homes to Willowtide with occupier
  names + `occupancy_status = 'occupied'`.

Not filled by this migration (left to the admin editor):
- rent / option / upfront / expected income / current value / loan amount
- beds / baths / BER / size / photos
- start_date / term_months (defaults to 36)

---

## 2. Provision Andrew's auth user

Supabase Dashboard → **Authentication → Users → Add user → "Create new user"**:

- **Email:** `Andrew@ownhomely.com`
- **Password:** generate one; share with Andrew via a trusted channel (1Password,
  signal, in person). He can change it on first login via /partner/account.
- **Auto-confirm user:** ✓ ON (skip the email verification step)

Copy the new user's `uuid` from the Users list (click the row → copy ID).

---

## 3. Link the auth user to the partner record + set the role

Back in the SQL Editor, run (replacing the uuid):

```sql
update public.partners
   set auth_user_id = '<ANDREW_AUTH_USER_UUID>'::uuid
 where name = 'Willowtide Ltd';

update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
                           || jsonb_build_object('role', 'partner')
 where email = 'Andrew@ownhomely.com';
```

The second statement sets `app_metadata.role = 'partner'` so RLS treats Andrew
as a partner (not a customer) and the sync trigger mirrors that onto his
`profiles.role`. Our middleware then routes him to `/partner` on login.

---

## 4. Verify

1. Sign out whatever account is current, sign in as `Andrew@ownhomely.com`.
2. You should land on `/partner` with "Welcome back, Andrew" + 3 properties
   showing all zeros for income / value (because the rent + value fields are
   still NULL).
3. The attention strip should be empty (no scheduled payments yet).

If the user lands on `/account` instead of `/partner`, re-check step 3's
second statement — the role on `app_metadata` is what middleware reads.

---

## 5. Fill in the real economics

Sign back in as yourself (staff). Then:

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

## 6. Add Richie as a team member

Once Andrew is logged in once, he (or you via staff preview) can go to
`/partner/account → Team members → + Add member` and invite:

- **Name:** Richie Carroll
- **Email:** Richie@ownhomely.com
- **Role:** Admin

This currently records the invite in Willowtide's local overlay. When the
`partner_members` table ships, Richie's row and his own auth user link in
the same operation; until then he either shares Andrew's login or you
provision a parallel partner record pointed at the same `auth_user_id` list
(not yet supported — flagged for Phase 2).

---

## Rollback

```sql
delete from public.partner_properties where partner_id in (select id from public.partners where name = 'Willowtide Ltd');
delete from public.partners where name = 'Willowtide Ltd';
delete from public.homes where id in ('kylemore-wood-killiney', '12-cushina-ave-portarlington', '25-the-bailey-naas');
-- Then in Supabase Dashboard → Auth → Users: delete the Andrew@ownhomely.com user.
```
