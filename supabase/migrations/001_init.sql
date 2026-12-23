-- 001_init.sql — Orbit MVP schema (aligned with PRD §10)
-- Run: supabase db push

-- Catalogues
create table interests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text,
  created_at timestamp with time zone default now()
);

create table ambitions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text,
  created_at timestamp with time zone default now()
);

create table skills_cat (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamp with time zone default now()
);

-- Core profile table
-- id must match auth.users.id via triggers (Supabase handles this)
create table profiles (
  id uuid primary key,
  display_name text not null,
  username text unique not null,
  bio text,
  avatar_url text,
  country_code text,
  city_region text,
  education_stage text check (education_stage in ('high_school', 'university', 'other')),
  age_band text check (age_band in ('13-15', '16-17', '18-20', '21-25', '26+')),
  discover_local boolean default false,
  discover_global boolean default false,
  onboarding_step integer default 1,
  onboarding_completed boolean default false,
  is_demo boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Join tables for interests, ambitions, skills
create table user_interests (
  user_id uuid references profiles on delete cascade,
  interest_id uuid references interests on delete cascade,
  created_at timestamp with time zone default now(),
  primary key (user_id, interest_id)
);

create table user_ambitions (
  user_id uuid references profiles on delete cascade,
  ambition_id uuid references ambitions on delete cascade,
  created_at timestamp with time zone default now(),
  primary key (user_id, ambition_id)
);

create table user_skills (
  user_id uuid references profiles on delete cascade,
  skill_id uuid references skills_cat on delete cascade,
  proficiency integer check (proficiency between 1 and 5),
  created_at timestamp with time zone default now(),
  primary key (user_id, skill_id)
);

-- Projects
create table projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles on delete cascade,
  title text not null,
  description text,
  status text default 'active',
  visibility text default 'public',
  created_at timestamp with time zone default now()
);

-- Connections (connection request → accept model)
create table connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references profiles on delete cascade,
  recipient_id uuid references profiles on delete cascade,
  status text check (status in ('pending', 'accepted', 'blocked')) default 'pending',
  created_at timestamp with time zone default now(),
  CONSTRAINT pair_unique UNIQUE (requester_id, recipient_id)
);

-- Circles
create table circles (
  id uuid primary key default gen_random_uuid(),
  topic text not null unique,
  description text,
  member_limit integer default 5,
  age_eligibility text check (age_eligibility in ('under_18', 'adults_only', 'all')),
  is_demo boolean default false,
  created_at timestamp with time zone default now()
);

create table circle_members (
  circle_id uuid references circles on delete cascade,
  user_id uuid references profiles on delete cascade,
  role text default 'member',
  joined_at timestamp with time zone default now(),
  primary key (circle_id, user_id)
);

-- Safety: blocked users (enforced bidirectional)
create table blocked_users (
  blocker_id uuid references profiles on delete cascade,
  blocked_user_id uuid references profiles on delete cascade,
  created_at timestamp with time zone default now(),
  check (blocker_id <> blocked_user_id),
  primary key (blocker_id, blocked_user_id)
);

-- Create indexes for discovery queries
create index idx_profiles_onboarding on profiles(onboarding_completed);
create index idx_profiles_age_band on profiles(age_band);
create index idx_profiles_country on profiles(country_code);
create index idx_user_interests_user on user_interests(user_id);
create index idx_user_interests_interest on user_interests(interest_id);
create index idx_connections_status on connections(status);