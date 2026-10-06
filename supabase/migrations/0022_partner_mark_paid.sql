-- ============================================================================
-- partner_payments.partner_marked_paid_at — the partner's "I've received this"
-- flag, visible to all partner members + staff. Prep for Xero/bank-feed
-- reconciliation that will populate this automatically later. Idempotent.
-- ============================================================================

alter table public.partner_payments
  add column if not exists partner_marked_paid_at timestamptz;

-- A SECURITY DEFINER RPC gates column-level writes. Postgres RLS can't
-- restrict which COLUMNS get updated, so instead of granting a broad update
-- policy we expose exactly one callable that toggles the mark — and only
-- when the caller is staff OR a member of the partner that owns the payment.
create or replace function public.set_partner_payment_mark(payment_id uuid, marked boolean)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  v_partner_id uuid;
  v_now timestamptz := now();
begin
  select pp.partner_id into v_partner_id
    from public.partner_payments pay
    join public.partner_properties pp on pp.id = pay.partner_property_id
   where pay.id = payment_id;
  if v_partner_id is null then raise exception 'payment not found'; end if;

  if not (
    public.is_staff()
    or v_partner_id in (select public.my_partner_ids())
  ) then
    raise exception 'not authorised';
  end if;

  update public.partner_payments
     set partner_marked_paid_at = case when marked then v_now else null end
   where id = payment_id;

  return case when marked then v_now else null end;
end;
$$;

revoke all on function public.set_partner_payment_mark(uuid, boolean) from public;
grant execute on function public.set_partner_payment_mark(uuid, boolean) to authenticated;
