-- ============================================================================
-- Extra screenshots per project (mobile apps)
--
-- Run this ONCE in the Supabase SQL Editor (Project > SQL Editor > New query).
-- It is idempotent: re-running it is harmless.
--
-- A project with extra screenshots is shown as a sideways-scrolling row of
-- screens (its thumbnail first), instead of one cropped landscape image.
-- Existing projects get an empty list, so nothing changes for them.
-- ============================================================================

alter table public.projects
    add column if not exists screenshots text[] not null default '{}';

-- Verify:
--   select title, screenshots from public.projects where cardinality(screenshots) > 0;
