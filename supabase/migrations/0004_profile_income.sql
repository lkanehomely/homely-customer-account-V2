-- Household income on the profile (shown in the back-office summary; later fed
-- from the application/affordability step). Run after 0001–0003. Idempotent.
alter table public.profiles add column if not exists income numeric;
