-- 005_profile_trigger.sql — Auto-create profiles on signup + catalog/owner RLS
-- Runs after 004_harden_rls.sql. Idempotent where possible.

-- ---------------------------------------------------------------------------
-- 1. Auto-create a profiles row for every new auth user.
--    001_init.sql notes "id must match auth.users.id" but no trigger existed;
--    without this, signup + the onboarding step PATCH would update 0 rows.
--    The trigger owns the initial row; the PATCH upsert (api/onboarding/step)
--    handles resuming users whose trigger insert failed.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, username, is_demo)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data->>'display_name'), ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    -- Deterministic fallback username; uniqueness conflicts fall back to a
    -- random suffix so signup never fails on the trigger.
    case
      when (select count(*) from public.profiles where username = split_part(coalesce(new.email, ''), '@', 1)) = 0
        then split_part(coalesce(new.email, ''), '@', 1)
      else lower(split_part(coalesce(new.email, ''), '@', 1)) || '_' || substr(md5(new.id::text), 1, 8)
    end,
    coalesce((new.raw_user_meta_data->>'is_demo')::boolean, false)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Catalogues: readable by any authenticated user (public reference data,
--    no private fields). Needed by the catalog API + onboarding multi-selects.
-- ---------------------------------------------------------------------------
alter table interests enable row level security;
alter table ambitions enable row level security;
alter table skills_cat enable row level security;

create policy "interests_select_authenticated" on interests
  for select to authenticated using (true);
create policy "ambitions_select_authenticated" on ambitions
  for select to authenticated using (true);
create policy "skills_cat_select_authenticated" on skills_cat
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- 3. Projects: 002 enabled RLS but defined no policy → projects were fully
--    locked. Owner can manage their own projects only (never someone else's).
-- ---------------------------------------------------------------------------
create policy "projects_select_own" on projects
  for select to authenticated
  using (auth.uid() = owner_id);

create policy "projects_insert_own" on projects
  for insert to authenticated
  with check (auth.uid() = owner_id);

create policy "projects_update_own" on projects
  for update to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "projects_delete_own" on projects
  for delete to authenticated
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- 4. Discovery preferences (PRD §6, step 8): profiles currently only holds
--    discover_local / discover_global. Add the remaining preference flags so
--    the step-8 allowlist has columns to write to.
-- ---------------------------------------------------------------------------
alter table profiles
  add column if not exists profile_visibility text
    check (profile_visibility in ('public', 'connections_only')),
  add column if not exists discover_communities boolean default false,
  add column if not exists discover_circles boolean default false;

