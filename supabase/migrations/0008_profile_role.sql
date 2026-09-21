-- Distinguish customer vs staff profiles. Every auth user gets a profiles row
-- from the signup trigger — including staff — which would otherwise show staff
-- in the back-office customer pipeline. Mirror the auth app_metadata.role onto
-- the profile so getCustomers() can exclude staff. Run after 0001–0007. Idempotent.

alter table public.profiles
  add column if not exists role text not null default 'customer';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('customer', 'staff'));

-- Signup: seed role from the new user's auth role (customer by default), and
-- keep seeding the lifecycle row as before.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, coalesce(new.raw_app_meta_data ->> 'role', 'customer'))
  on conflict (id) do update set role = excluded.role;
  insert into public.customer_lifecycle (profile_id)
  values (new.id)
  on conflict (profile_id) do nothing;
  return new;
end;
$$;

-- Keep profiles.role in sync when a user's role claim changes later
-- (e.g. running grant-staff.sql flips someone to staff).
create or replace function public.sync_profile_role()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  update public.profiles
    set role = coalesce(new.raw_app_meta_data ->> 'role', 'customer')
    where id = new.id;
  return new;
end;
$$;
drop trigger if exists on_auth_user_role_change on auth.users;
create trigger on_auth_user_role_change
  after update of raw_app_meta_data on auth.users
  for each row execute function public.sync_profile_role();

-- Backfill existing profiles from the current auth role.
update public.profiles p
  set role = coalesce(
    (select u.raw_app_meta_data ->> 'role' from auth.users u where u.id = p.id),
    'customer'
  );
