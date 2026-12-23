-- ============================================================================
-- Homepage order for featured projects, and hiding projects
--
-- Run this ONCE in the Supabase SQL Editor (Project > SQL Editor > New query).
-- It is idempotent: re-running it is harmless.
--
-- featured_order: the order featured projects take on the homepage. The first
--   one (with a screenshot) fills the big tile. Separate from sort_order, which
--   orders the projects page.
-- hidden: true keeps a project off the public site without deleting it.
-- ============================================================================

alter table public.projects
    add column if not exists featured_order integer;

alter table public.projects
    add column if not exists hidden boolean not null default false;

-- Give today's featured projects the order they already have on the homepage,
-- so nothing moves until you reorder them in the dashboard.
update public.projects p
set featured_order = ranked.position
from (
    select id, row_number() over (order by sort_order) - 1 as position
    from public.projects
    where featured
) ranked
where p.id = ranked.id
  and p.featured_order is null;

-- Verify:
--   select title, featured, featured_order, hidden from public.projects
--   order by featured desc, featured_order, sort_order;
