-- 20261226235000_reports.sql — Reports table for user safety (SAFE-01)
-- Run: supabase db push

-- Reports: user-submitted safety reports
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references profiles on delete cascade,
  target_id uuid references profiles on delete cascade,
  reason text not null,
  details jsonb,
  created_at timestamp with time zone default now()
);

-- Indexes for moderation lookups
create index if not exists idx_reports_reporter on reports(reporter_id);
create index if not exists idx_reports_target on reports(target_id);

-- Row Level Security: reports are private to the reporter (and moderators)
alter table reports enable row level security;

create policy "reports_insert_own" on reports
  for insert to authenticated
  with check (auth.uid() = reporter_id);

create policy "reports_select_moderator_or_own" on reports
  for select to authenticated
  using (auth.uid() = reporter_id or auth.role() = 'moderator');

create policy "reports_select_own" on reports
  for select to authenticated
  using (auth.uid() = reporter_id);