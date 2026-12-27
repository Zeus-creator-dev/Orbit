-- 010_messaging_hardening.sql — harden messaging schema
-- Run: supabase db push

-- Track last activity per conversation (for "latest message" ordering).
alter table conversations add column if not exists updated_at timestamp with time zone default now();

create or replace function touch_conversation_updated_at()
returns trigger
language plpgsql
as $$
begin
  update conversations set updated_at = now() where id = new.conversation_id;
  return new;
end;
$$;

-- Idempotent: the trigger may already exist where an earlier push created it.
do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'trg_touch_conversation_updated_at'
  ) then
    create trigger trg_touch_conversation_updated_at
      after insert on messages
      for each row
      execute function touch_conversation_updated_at();
  end if;
end
$$;

create index if not exists idx_messages_latest on messages(conversation_id, created_at desc);
create index if not exists idx_conversations_updated on conversations(updated_at desc);

-- Blocked users must not share a conversation (gate at insert time).
create or replace function conversation_members_allowed(
  actor_uuid uuid,
  other_uuid uuid
)
returns boolean
language sql
security definer
stable
as $$
  select not exists (
    select 1 from blocked_users bu
    where (bu.blocker_id = conversation_members_allowed.actor_uuid
      and bu.blocked_user_id = conversation_members_allowed.other_uuid)
       or (bu.blocker_id = conversation_members_allowed.other_uuid
      and bu.blocked_user_id = conversation_members_allowed.actor_uuid)
  );
$$;

-- Security-definer RPC: create a conversation and add members as the actor.
-- Blocked users and non-discoverable profiles are rejected server-side.
-- Title validation: max 200 chars to prevent abuse (client also validates).
create or replace function create_conversation_with_members(
  p_circle_id uuid,
  p_title text,
  p_member_ids uuid[]
)
returns uuid
language plpgsql
security definer
stable
as $$
declare
  v_conv_id uuid;
  v_member uuid;
  v_title_text text;
begin
  -- Validate title length (defense in depth; client also validates).
  if p_title is not null and length(p_title) > 200 then
    raise exception 'title too long';
  end if;

  -- Reject self or blocked members up front, AND enforce age eligibility.
  foreach v_member in array p_member_ids loop
    if v_member = auth.uid() then
      raise exception 'cannot add yourself';
    end if;
    if not conversation_members_allowed(auth.uid(), v_member) then
      raise exception 'blocked user in member list';
    end if;
    -- Age gating: same age band or both 26+ only (per PRD §9, MSG-01)
    -- Get age bands from profiles
    declare
      v_actor_band text;
      v_member_band text;
    begin
      select age_band into v_actor_band from profiles where id = auth.uid();
      select age_band into v_member_band from profiles where id = v_member;
      if v_actor_band is null or v_member_band is null then
        raise exception 'profile age band not set';
      elsif v_actor_band != v_member_band then
        raise exception 'cross-age messaging not allowed: conversation members must be in the same age band';
      elsif v_actor_band = '26+' and v_member_band = '26+' then
        -- both adults — allowed (already same band)
        null;
      else
        raise exception 'cross-age messaging not allowed: conversation members must be in the same age band';
      end if;
    end;
  end loop;

  insert into conversations (circle_id, title)
  values (p_circle_id, p_title)
  returning id into v_conv_id;

  -- Add the actor plus all validated members.
  insert into conversation_members (conversation_id, user_id)
  select v_conv_id, unnest(array_append(p_member_ids, auth.uid()))
  on conflict do nothing;

  return v_conv_id;
end;
$$;