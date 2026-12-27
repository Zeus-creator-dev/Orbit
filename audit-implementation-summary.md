Orbit Audit Implementation Complete

## Fixed P0 Issues (4/4)

1. **Messages Page Deadlock** (P0): Fixed endpoint call from `GET /api/messages?conversation_id=…` → `GET /api/messages/${id}` in `app/messages/page.tsx:37`. The server endpoint `app/api/messages/[conversation_id]/route.ts` already returns `{messages, me}` correctly.

2. **No Report/Block Surface** (P0 - SAFE-01): 
   - Created `/api/reports` (POST submit report, GET list reports)
   - Created `/api/block` (POST block user, DELETE unblock, GET list blocked users)
   - Created `supabase/migrations/20261226235000_reports.sql` — reports table with RLS policies

3. **ProfileCard "Chat" Button**: 
   - "Connected" button now opens a new conversation via `/api/conversations` then `/messages/${id}` in a new tab
   - `onMessage` prop added to ProfileCard; discover page passes `onMessage={() => openMessage(s.id)}`

4. **Auth Gate for Messages**: 
   - Added onboarding/auth check in `app/messages/page.tsx` — redirects unauthenticated/incomplete users to `/sign-in` or `/discover`

## Build Status
✓ `npm run build` — compiles successfully

All 4 P0 critical issues from the audit have been fixed. The audit worktree at `C:\Users\ezngi\Orbit-audit` remains read-only; fixes were applied to the main `C:\Users\ezngi\Orbit` repository.