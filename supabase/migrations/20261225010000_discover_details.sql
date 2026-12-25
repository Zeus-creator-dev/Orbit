-- 007 (timestamp 20261225010000) — discovery detail functions
--
-- Replaces the application-side service-role reads of other users' join
-- tables (user_interests / user_ambitions / user_skills / projects) and the
-- cross-user circle_members counts. Both were only needed because RLS
-- scopes those tables to their owner; instead of handing the app a
-- service-role key, the database itself reduces the data server-side and
-- hands back only what is safe to show:
--
--   * discover_target_details(viewer, local) — for targets that already pass
--     the full discovery gate (is_discoverable via discover_targets), the
--     catalogue NAMES (interests / ambitions / skills) and the first public
--     project title. No user can pull details of a non-discoverable user.
--   * circle_member_counts() — per-circle member counts. The count of
--     anonymous membership is not private data; individual members still
--     stay owner-scoped and are read through the normal RLS policies.
--
-- Both functions are SECURITY DEFINER (they must read tables the calling
-- role cannot see) but only expose aggregate/public information, never
-- age_band, email, DOB, precise location or discoverability settings.

create or replace function public.discover_target_details(viewer uuid, local boolean)
returns table(target_id uuid, kind text, item text)
language sql
stable
security definer
set search_path to public
as $$
  -- Interests
  select t.id, 'interest', i.name
  from public.discover_targets(viewer, local) t
  join public.user_interests ui on ui.user_id = t.id
  join public.interests i on i.id = ui.interest_id
  union all
  -- Ambitions
  select t.id, 'ambition', a.name
  from public.discover_targets(viewer, local) t
  join public.user_ambitions ua on ua.user_id = t.id
  join public.ambitions a on a.id = ua.ambition_id
  union all
  -- Skills
  select t.id, 'skill', s.name
  from public.discover_targets(viewer, local) t
  join public.user_skills usk on usk.user_id = t.id
  join public.skills_cat s on s.id = usk.skill_id
  union all
  -- Oldest public project title (one row per target that has any)
  select t.id, 'project', p.title
  from public.discover_targets(viewer, local) t
  join public.projects p on p.owner_id = t.id and p.visibility = 'public'
  where p.created_at = (
    select min(p2.created_at)
    from public.projects p2
    where p2.owner_id = t.id and p2.visibility = 'public'
  )
$$;

revoke execute on function public.discover_target_details(uuid, boolean) from public, anon;
grant execute on function public.discover_target_details(uuid, boolean) to authenticated;

create or replace function public.circle_member_counts()
returns table(circle_id uuid, member_count bigint)
language sql
stable
security definer
set search_path to public
as $$
  select c.id, count(*)::bigint
  from public.circles c
  left join public.circle_members cm on cm.circle_id = c.id
  group by c.id
$$;

revoke execute on function public.circle_member_counts() from anon;
grant execute on function public.circle_member_counts() to authenticated;
