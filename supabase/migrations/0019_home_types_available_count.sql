-- ============================================================================
-- Add `available_count` to home_types so each unit type in a development can
-- carry "N available" (e.g. Riverside Manor's Cedar type has 3 units left).
--
-- The marketing website and the customer account both render the same model:
--   * home with no home_types  -> single listing (one-off property)
--   * home with home_types     -> development; each type shows beds / size /
--                                 rent / option + an "N available" badge.
--
-- Nullable so existing rows stay valid.
-- ============================================================================

alter table public.home_types add column if not exists available_count integer;
