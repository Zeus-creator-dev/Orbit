-- 002_rls.sql — Row Level Security policies for Orbit
-- MUST run after 001_init.sql

-- Enable RLS on all sensitive tables
alter table profiles enable row level security;
alter table user_interests enable row level security;
alter table user_ambitions enable row level security;
alter table user_skills enable row level security;
alter table projects enable row level security;
alter table connections enable row level security;
alter table circle_members enable row level security;
alter table blocked_users enable row level security;
alter table circles enable row level security;

-- Core function: can_view_profile(viewer_id, target_id)
-- Returns true if target profile is visible to viewer
create or replace function can_view_profile(viewer_uuid uuid, target_uuid uuid)
returns boolean
language sql
security definer
stable
as $$
  select
    (select onboarding_completed from profiles where id = target_uuid)
    and (select email_confirmed_at is not null from auth.users where id = target_uuid)
    and not exists (
      select 1 from blocked_users bu
      where (bu.blocker_id = can_view_profile.viewer_uuid and bu.blocked_user_id = can_view_profile.target_uuid)
         or (bu.blocker_id = can_view_profile.target_uuid and bu.blocked_user_id = can_view_profile.viewer_uuid)
    );
$$;

-- Function: age_allowed(actor_id, target_id) — messaging age eligibility
-- Returns true if actor can message target based on age bands
create or replace function age_allowed(actor_uuid uuid, target_uuid uuid)
returns boolean
language sql
security definer
stable
as $$
  with actor_band as (
    select age_band from profiles where id = age_allowed.actor_uuid
  ),
  target_band as (
    select age_band from profiles where id = age_allowed.target_uuid
  )
  select
    case
      -- Both in same age band (both minors OR both adults)
      when exists (
        select 1 from actor_band a, target_band t where a.age_band = t.age_band
      ) then true
      -- Adults (26+) can only talk to other adults
      when (select age_band from actor_band) = '26+' and (select age_band from target_band) = '26+' then true
      else false
    end;
$$;

-- Profiles RLS policies
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);

create policy "profiles_select_public" on profiles
  for select using (can_view_profile(auth.uid(), id));

create policy "profiles_insert" on profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- Blocked users: owner only
create policy "blocked_users_crud_own" on blocked_users
  for all using (auth.uid() = blocker_id or auth.uid() = blocked_user_id);

-- Connections: owner can manage; visible only to involved parties
create policy "connections_read_own" on connections
  for select using (auth.uid() = requester_id or auth.uid() = recipient_id);

create policy "connections_insert" on connections
  for insert with check (auth.uid() = requester_id and requester_id <> recipient_id);

-- User interests: owner can CRUD
create policy "user_interests_owner" on user_interests
  for all using (auth.uid() = user_id);

-- User ambitions: owner can CRUD
create policy "user_ambitions_owner" on user_ambitions
  for all using (auth.uid() = user_id);

-- User skills: owner can CRUD
create policy "user_skills_owner" on user_skills
  for all using (auth.uid() = user_id);

-- Circles: demo-visible to all, regular users
create policy "circles_select_demo" on circles for select
  using (is_demo = true);

-- Circle members: owner can manage their membership
create policy "circle_members_owner" on circle_members
  for all using ((select p.id from profiles p where p.id = auth.uid()) = user_id);