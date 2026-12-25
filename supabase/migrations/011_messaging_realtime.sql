-- 011_messaging_realtime.sql — enable Supabase Realtime on messaging tables
-- Run: supabase db push (realtime must be enabled in the project for clients to receive events)

alter publication supabase_realtime add table conversations;
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table message_reads;
alter publication supabase_realtime add table conversation_members;
