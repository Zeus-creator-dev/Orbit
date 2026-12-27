-- Reconcile is_conversation_member parameter names.
-- Remote DB has a drifted variant is_conversation_member(p_conversation_id, p_user_id);
-- repo code and migration 009 call it with (conversation_id, user_id).
-- PostgREST named-arg dispatch fails when both variants coexist, so drop any
-- p_-prefixed variant and recreate the canonical signature.
drop function if exists public.is_conversation_member(p_conversation_id uuid, p_user_id uuid);
drop function if exists public.is_conversation_member(uuid, uuid) cascade;

create or replace function public.is_conversation_member(conversation_id uuid, user_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = conversation_id
      and cm.user_id = user_id
  );
$$;

grant execute on function public.is_conversation_member(uuid, uuid) to authenticated;
alter function public.is_conversation_member(uuid, uuid) owner to postgres;
