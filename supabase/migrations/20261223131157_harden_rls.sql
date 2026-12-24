-- 004_harden_rls.sql — Harden RLS for Orbit MVP (binding PRD rules §1, §4)
-- Runs after 003_constraints.sql. Idempotent where possible.

-- ---------------------------------------------------------------------------
-- 1. Connections: age-gated INSERT (sender cannot request across age bands)
--    PRD §4: under-18 only within same age band; adults only with adults.
--    age_allowed() (defined in 002_rls.sql) encodes exactly this rule.
-- ---------------------------------------------------------------------------
drop policy if exists connections_insert on connections;

create policy "connections_insert" on connections
  for insert to authenticated
  with check (
    auth.uid() = requester_id
    and requester_id <> recipient_id
    and age_allowed(requester_id, recipient_id)
  );

-- ---------------------------------------------------------------------------
-- 2. Connections: UPDATE (recipient accepts a request; server-side age gate)
--    Only the recipient may act on a pending request, and only when the
--    pairing passes the age eligibility rule (server-side enforcement only).
-- ---------------------------------------------------------------------------
create policy "connections_update_accept" on connections
  for update to authenticated
  using ( auth.uid() = recipient_id )
  with check (
    auth.uid() = recipient_id
    and age_allowed(requester_id, recipient_id)
  );

-- ---------------------------------------------------------------------------
-- 3. Profiles: UPDATE own row with WITH CHECK (no ownership/id hijack)
--    Supabase security checklist: UPDATE needs both USING and WITH CHECK.
-- ---------------------------------------------------------------------------
drop policy if exists profiles_update_own on profiles;

create policy "profiles_update_own" on profiles
  for update to authenticated
  using ( auth.uid() = id )
  with check ( auth.uid() = id );

-- ---------------------------------------------------------------------------
-- 4. Blocked users: a block may only be created by the blocker (no forgery)
--    Split the old catch-all policy so INSERT is strictly blocker-owned.
-- ---------------------------------------------------------------------------
drop policy if exists blocked_users_crud_own on blocked_users;

create policy "blocked_users_select_own" on blocked_users
  for select to authenticated
  using ( auth.uid() = blocker_id or auth.uid() = blocked_user_id );

create policy "blocked_users_insert_own" on blocked_users
  for insert to authenticated
  with check ( auth.uid() = blocker_id );

create policy "blocked_users_delete_own" on blocked_users
  for delete to authenticated
  using ( auth.uid() = blocker_id );

-- ---------------------------------------------------------------------------
-- 5. Profiles: age_band is private (PRD §1) — never exposed in SELECT.
--    RLS cannot filter columns, so expose a public view WITHOUT age_band
--    for discovery, and remove the table-level public select that leaked it.
--    The view applies the same gating as can_view_profile (onboarding done,
--    email confirmed, not blocked) so blocked or incomplete profiles stay
--    undiscoverable.
-- ---------------------------------------------------------------------------
drop policy if exists profiles_select_public on profiles;

-- Discovery view: public fields only, age_band excluded (PRD §1: private).
-- security_invoker = false so the view runs as its owner (postgres, bypassrls)
-- and returns the discovery set to any authenticated caller regardless of the
-- per-row "select own" policy on profiles. Gating keeps blocked, incomplete
-- and unconfirmed profiles undiscoverable.
create or replace view profiles_public as
  select
    p.id, p.display_name, p.username, p.bio, p.avatar_url, p.country_code,
    p.city_region, p.education_stage, p.discover_local, p.discover_global,
    p.onboarding_completed, p.created_at, p.updated_at
  from profiles p
  where p.onboarding_completed
    and exists (
      select 1 from auth.users u
      where u.id = p.id and u.email_confirmed_at is not null
    )
    and not exists (
      select 1 from blocked_users bu
      where (bu.blocker_id = p.id or bu.blocked_user_id = p.id)
    );

alter view profiles_public set (security_invoker = false);
alter view profiles_public owner to postgres;
grant select on profiles_public to authenticated;
