-- 012_circle_chat.sql — make circle chats actually work
--
-- Root cause of the broken join->chat flow: the circle conversation route
-- inserted a `conversations` row but never seeded `conversation_members`,
-- while every read on `conversations`, `messages`, and the send gate all
-- RLS-gate off `conversation_members`. So members could not see the
-- conversation, could not read history, could not send, and the members
-- list returned only the caller. Fix: one security-definer RPC that
-- get-or-creates the circle's conversation AND seeds it with all current
-- circle members, a public-safe member-names RPC, a unique partial index
-- so concurrent loads can't duplicate the conversation, and a trigger so
-- later joiners are added to the existing conversation.
--
-- Run: supabase db push

-- One conversation per circle. Race-proof the get-or-create.
create unique index if not exists conversations_circle_unique
  on conversations (circle_id)
  where circle_id is not null;

-- Get-or-create the circle's conversation and seed every current circle
-- member as a conversation member. Idempotent: re-running adds only
-- missing members; new joiners are covered by the trigger below.
create or replace function public.get_or_create_circle_conversation(p_circle_id uuid)
returns uuid
language plpgsql
security definer
volatile
set search_path = public
as $$
declare
  v_conv_id uuid;
begin
  if not exists (
    select 1 from circle_members
    where circle_id = p_circle_id and user_id = auth.uid()
  ) then
    raise exception 'not a circle member';
  end if;

  loop
    select id into v_conv_id
    from conversations
    where circle_id = p_circle_id
    limit 1;
    if v_conv_id is not null then
      exit;
    end if;
    begin
      insert into conversations (circle_id, title)
      values (p_circle_id, 'Circle Chat')
        on conflict (circle_id) where circle_id is not null do nothing
      returning id into v_conv_id;
      if v_conv_id is null then
        continue; -- lost the insert race; the loop re-selects
      end if;
      exit;
    exception when unique_violation then
      continue;
    end;
  end loop;

  insert into conversation_members (conversation_id, user_id)
  select v_conv_id, user_id
  from circle_members
  where circle_id = p_circle_id
  on conflict do nothing;

  return v_conv_id;
end;
$$;

grant execute on function public.get_or_create_circle_conversation(uuid) to authenticated;

-- Public-safe names for the chat members list. Only circles the caller
-- belongs to; names come from the RLS-gated profiles_public view, so no
-- private fields (age_band, visibility) are exposed.
create or replace function public.circle_member_names(p_circle_id uuid)
returns table (user_id uuid, display_name text, username text, country_code text)
language sql
security definer
stable
set search_path = public
as $$
  select cm.user_id, p.display_name, p.username, p.country_code
  from circle_members cm
  join profiles_public p on p.id = cm.user_id
  where cm.circle_id = p_circle_id
    and exists (
      select 1 from circle_members c2
      where c2.circle_id = p_circle_id and c2.user_id = auth.uid()
    )
  order by p.display_name nulls last
$$;

grant execute on function public.circle_member_names(uuid) to authenticated;

-- Add later joiners to the circle's existing conversation.
create or replace function public.circle_member_join_conversation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conv_id uuid;
begin
  if new.role = 'member' then
    select id into v_conv_id
    from conversations
    where circle_id = new.circle_id
    limit 1;
    if v_conv_id is not null then
      insert into conversation_members (conversation_id, user_id)
      values (v_conv_id, new.user_id)
      on conflict do nothing;
    end if;
  end if;
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'trg_circle_member_join_conversation'
  ) then
    create trigger trg_circle_member_join_conversation
      after insert on circle_members
      for each row
      execute function public.circle_member_join_conversation();
  end if;
end
$$;
