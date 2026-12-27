-- 009_messaging.sql — Messaging tables for Orbit communities and circles
-- Idempotent: safe to re-apply where the objects already exist (the remote
-- branch recorded this migration content under version 20261225215120).
-- Run: supabase db push

-- Conversations: circles or 1:1 chats
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles on delete set null, -- null for 1:1 chats
  title text, -- optional for group convos
  created_at timestamp with time zone default now()
);

create table if not exists conversation_members (
  conversation_id uuid references conversations on delete cascade,
  user_id uuid references profiles on delete cascade,
  joined_at timestamp with time zone default now(),
  primary key (conversation_id, user_id)
);

-- Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations on delete cascade,
  author_id uuid references profiles on delete cascade,
  content text not null,
  is_deleted boolean default false,
  edited_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- Read receipts
create table if not exists message_reads (
  message_id uuid references messages on delete cascade,
  user_id uuid references profiles on delete cascade,
  read_at timestamp with time zone default now(),
  primary key (message_id, user_id)
);

-- Indexes for performance
create index if not exists idx_messages_conversation on messages(conversation_id, created_at);
create index if not exists idx_messages_author on messages(author_id);
create index if not exists idx_conversation_members_user on conversation_members(user_id);

-- Row Level Security: messaging is private to participants only
alter table conversations enable row level security;
alter table conversation_members enable row level security;
alter table messages enable row level security;
alter table message_reads enable row level security;

-- Conversations: visible only to members; anyone authenticated may create one
drop policy if exists "conversations_select_member" on conversations;
create policy "conversations_select_member" on conversations
  for select to authenticated
  using (
    exists (
      select 1 from conversation_members cm
      where cm.conversation_id = conversations.id
        and cm.user_id = auth.uid()
    )
  );

drop policy if exists "conversations_insert_any" on conversations;
create policy "conversations_insert_any" on conversations
  for insert to authenticated
  with check (true);

-- Conversation members: only your own membership rows
drop policy if exists "conversation_members_own" on conversation_members;
create policy "conversation_members_own" on conversation_members
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Messages: visible to conversation members; author writes/edits their own
drop policy if exists "messages_select_member" on messages;
create policy "messages_select_member" on messages
  for select to authenticated
  using (
    exists (
      select 1 from conversation_members cm
      where cm.conversation_id = messages.conversation_id
        and cm.user_id = auth.uid()
    )
  );

drop policy if exists "messages_insert_author" on messages;
create policy "messages_insert_author" on messages
  for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "messages_update_author" on messages;
create policy "messages_update_author" on messages
  for update to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Read receipts: only your own
drop policy if exists "message_reads_own" on message_reads;
create policy "message_reads_own" on message_reads
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- RPC: is caller a member of conversation? (006-style gate)
-- Drop first: CREATE OR REPLACE cannot rename input parameters, and the
-- remote variant was created with p_-prefixed names. DROP + CREATE is safe.
drop function if exists public.is_conversation_member(uuid, uuid);
create function public.is_conversation_member(conversation_id uuid, user_id uuid)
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

-- RPC for conversations the user belongs to (security definer, 006-style)
-- Drop first: CREATE OR REPLACE cannot change return type; the remote
-- variant's return type has drifted (conversations vs public.conversations).
drop function if exists public.my_conversations();
create function public.my_conversations()
returns setof public.conversations
language sql
security definer
stable
as $$
  select c.* from public.conversations c
  join public.conversation_members cm on c.id = cm.conversation_id
  where cm.user_id = auth.uid()
$$;

grant execute on function public.my_conversations() to authenticated;
