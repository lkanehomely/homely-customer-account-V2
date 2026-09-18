-- A customer can be matched to a home they found themselves (the "choose your
-- own" path) that isn't in the available-homes catalogue. Store that as a free
-- label on the lifecycle record (assigned_home_id stays null for these).
-- Run after 0001–0005. Idempotent.
alter table public.customer_lifecycle add column if not exists assigned_property_label text;
