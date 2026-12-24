-- 006_discover.sql — Discover v1: server-side discovery gate + circle join
-- Runs after 005_profile_trigger.sql. Idempotent where possible.
--
-- PRD §6/§8/§10: discovery lists must be filtered server-side — onboarding
-- complete, email confirmed, not blocked (either direction), age-eligible
-- (PRD §4), discoverability preference respected, private visibility
-- (connections_only) hidden from open discovery, no age_band leak.

-- ---------------------------------------------------------------------------
-- 1. Shared discoverability predicate (PRD §1, §4, §6, §8, §10).
--    SECURITY DEFINER over auth.users: the anonymous role has no SELECT on
--    auth.users, so the confirmation check must run as the owner.
-- ---------------------------------------------------------------------------
create or replace function public.is_discoverable(viewer uuid, target uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select
    (select p.onboarding_completed from public.profiles p where p.id = target)
    and exists (select 1 from auth.users u where u.id = target and u.email_confirmed_at is not null)
    and not exists (
      select 1 from public.blocked_users bu
      where (bu.blocker_id = target and bu.blocked_user_id = viewer)
         or (bu.blocker_id = viewer and bu.blocked_user_id = target)
    )
    and public.age_allowed(viewer, target)
    and (
      select (coalesce(p.profile_visibility, 'public') = 'public'
             and coalesce(p.discover_global, false))
      from public.profiles p where p.id = target
    );
$$;

revoke execute on function public.is_discoverable(uuid, uuid) from anon;
grant execute on function public.is_discoverable(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 2. discover_targets(viewer, local): the full discovery gate in one call.
--    local=true  → Around Me: same country, opt-in local discoverability.
--    local=false → Elsewhere / Find Your Orbit: global, opt-in global.
--    Never exposes age_band, email or precise location.
-- ---------------------------------------------------------------------------
create or replace function public.discover_targets(viewer uuid, local boolean)
returns table (
  id uuid,
  display_name text,
  username text,
  bio text,
  avatar_url text,
  education_stage text,
  country_code text,
  city_region text,
  discover_local boolean,
  discover_global boolean,
  is_demo boolean,
  created_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    p.id, p.display_name, p.username, p.bio, p.avatar_url,
    p.education_stage, p.country_code, p.city_region,
    p.discover_local, p.discover_global, p.is_demo, p.created_at
  from public.profiles p
  where p.id <> viewer
    and public.is_discoverable(viewer, p.id)
    and (
      case when local
        then exists (
          select 1 from public.profiles v
          where v.id = viewer
            and coalesce(v.discover_local, false)
            and v.country_code is not null
            and p.country_code = v.country_code
        )
        else coalesce(p.discover_global, false)
      end
    );
$$;

revoke execute on function public.discover_targets(uuid, boolean) from anon, public;
grant execute on function public.discover_targets(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- 3. profiles_public now funnels through the same gate. The 004 view kept
--    the pre-006 rules (no age gate, no visibility flag) and would still
--    leak cross-band / connections-only rows to anyone who queries it.
-- ---------------------------------------------------------------------------
drop policy if exists profiles_select_public on profiles;

-- Column set changed (onboarding_completed → is_demo): replace can't drop
-- a view column, so drop and recreate.
drop view if exists public.profiles_public;

-- The view is viewer-relative: auth.uid() resolves from the request JWT even
-- under security_invoker=false, so each caller only sees rows that pass the
-- full gate (blocked, cross-band and opt-out targets are excluded per-viewer).
create view public.profiles_public as
  select
    p.id, p.display_name, p.username, p.bio, p.avatar_url, p.country_code,
    p.city_region, p.education_stage, p.discover_local, p.discover_global,
    p.is_demo, p.created_at, p.updated_at
  from public.profiles p
  where public.is_discoverable(auth.uid(), p.id);
alter view public.profiles_public set (security_invoker = false);
alter view public.profiles_public owner to postgres;
grant select on public.profiles_public to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Circles (PRD §9, CIR-01): conversation prompts, public browsing, and a
--    server-side-eligible JOIN. Circles are reference data (like the
--    catalogues), so any authenticated user can browse; joining is gated by
--    age_eligibility via the security-definer check below — the 004-era
--    "demo only" policy is retired.
-- ---------------------------------------------------------------------------
alter table circles
  add column if not exists conversation_prompts text[];

drop policy if exists circles_select_demo on circles;

drop policy if exists "circles_select_authenticated" on circles; create policy "circles_select_authenticated" on circles
  for select to authenticated
  using (true);

create or replace function public.circle_join_allowed(actor uuid, circle uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  with c as (
    select coalesce(c.age_eligibility, 'all') as cage from circles c where c.id = circle
  ),
  b as (
    select coalesce(p.age_band, '') as band from profiles p where p.id = actor
  )
  select
    exists (select 1 from b)
    and not exists (select 1 from circle_members where circle_id = circle and user_id = actor)
    and (
      select count(*) from circle_members cm where cm.circle_id = circle
    ) < (select member_limit from circles where id = circle)
    and case (select cage from c)
      when 'under_18' then (select band from b) in ('13-15', '16-17')
      when 'adults_only' then (select band from b) in ('18-20', '21-25', '26+')
      else true
    end;
$$;

revoke execute on function public.circle_join_allowed(uuid, uuid) from anon;
grant execute on function public.circle_join_allowed(uuid, uuid) to authenticated;

drop policy if exists "circle_members_insert_eligible" on circle_members; create policy "circle_members_insert_eligible" on circle_members
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and public.circle_join_allowed(user_id, circle_id)
  );


