-- 011_age_gated_messaging.sql — Age-gated messaging (PRD §9, MSG-01)
-- Run: supabase db push
-- Conversation creation must go through security-definer RPCs
-- (create_conversation_with_members from 010, which rejects cross-age
-- member lists, and get_or_create_circle_conversation from 012).
-- This migration removes the permissive direct-insert policy so that raw
-- INSERTs into conversations are blocked by default RLS.

drop policy if exists "conversations_insert_any" on conversations;
drop policy if exists "conversations_insert_age_gated" on conversations;

-- No replacement insert policy: with RLS enabled and no insert policy, only
-- security-definer RPCs can create conversations, which enforces age gating.
