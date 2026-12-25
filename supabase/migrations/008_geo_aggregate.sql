-- 008_geo_aggregate.sql — server-side country aggregation (PRD §8, ELSE-03)
--
-- Viewer-independent aggregate: counts eligible global orbiters per country.
-- Eligibility mirrors the discover cohort without any per-viewer rule, so
-- repeated or filtered queries can never triangulate an individual.
-- The route layer (app/api/elsewhere) applies the PRD §8 display policy;
-- this function returns exact counts to that layer only.
create or replace function public.geo_aggregate()
returns table (country_code text, orbiters bigint, last_refreshed_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.country_code,
    count(*)::bigint,
    now()
  from public.profiles p
  join auth.users a on a.id = p.id
  where p.country_code is not null
    and p.onboarding_completed
    and p.discover_global
    and a.email_confirmed_at is not null
  group by p.country_code
$$;

grant execute on function public.geo_aggregate() to anon, authenticated;
