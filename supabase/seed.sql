-- seed.sql — Demo data for Orbit MVP (PRD §9, §14, §18)
-- Idempotent: every insert uses on conflict do nothing.
--
-- Demo users are clearly identified fiction (PRD §18): they carry
-- `is_demo = true` in profiles and `demo-*@orbit.example` emails. The app
-- renders a "Demo" badge from `is_demo`, so a demo account never looks like
-- a real student. Password for every demo account: `orbit-demo`.
-- They are email-confirmed (demo bypass) and have completed onboarding,
-- which is exactly what the discovery gate (006) requires.

-- ---------------------------------------------------------------------------
-- Catalogue (interests / ambitions / skills)
-- ---------------------------------------------------------------------------
insert into interests (name, slug, category) values
('artificial-intelligence', 'artificial-intelligence', 'tech'),
('web-development', 'web-development', 'tech'),
('mobile-apps', 'mobile-apps', 'tech'),
('game-development', 'game-development', 'tech'),
('data-science', 'data-science', 'tech'),
('creative-writing', 'creative-writing', 'arts'),
('digital-art', 'digital-art', 'arts'),
('photography', 'photography', 'arts'),
('music', 'music', 'arts'),
('student-founders', 'student-founders', 'business'),
('design', 'design', 'business'),
('career-planning', 'career-planning', 'education'),
('study-group', 'study-group', 'education'),
('sports', 'sports', 'recreation')
on conflict (slug) do nothing;

insert into ambitions (name, slug, category) values
('make-friends', 'make-friends', 'social'),
('build-projects', 'build-projects', 'creation'),
('learn-skills', 'learn-skills', 'growth'),
('explore-careers', 'explore-careers', 'career'),
('find-collaborators', 'find-collaborators', 'collaboration')
on conflict (slug) do nothing;

insert into skills_cat (name, slug) values
('python', 'python'),
('javascript', 'javascript'),
('react', 'react'),
('nodejs', 'nodejs'),
('html-css', 'html-css'),
('ai-ml', 'ai-ml'),
('game-dev', 'game-dev'),
('photoshop', 'photoshop'),
('figma', 'figma'),
('git', 'git'),
('sql', 'sql'),
('arduino', 'arduino')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Connection circles (PRD §9) with conversation prompts
-- ---------------------------------------------------------------------------
insert into circles (topic, description, member_limit, age_eligibility, is_demo, conversation_prompts) values
('Student Founders', 'Discuss startup ideas, MVP building, and launching products as students', 5, 'all', true,
 array['What is the smallest thing you could build and ship this month?', 'What problem of your own could you solve with software?']),
('AI Explorers', 'Learn AI/ML fundamentals, prompt engineering, and building AI projects', 5, 'all', true,
 array['What has a model surprised you with recently?', 'What would you want to automate in your own life?']),
('Future Engineers', 'Share engineering challenges, projects, and career paths', 5, 'all', true,
 array['What is the hardest bug you have ever fixed?', 'Which engineering path are you exploring, and why?']),
('Creative Minds', 'Showcase art, writing, music, and creative projects', 5, 'all', true,
 array['What is the last thing you made that you are proud of?', 'Which tool changed the way you create?']),
('Student Writers', 'Exchange stories, screenwriting tips, and creative writing', 5, 'all', true,
 array['What are you writing right now?', 'Which story stayed with you the longest?']),
('Young Makers', 'For 13-17 year olds: maker clubs, first projects, first teams', 5, 'under_18', true,
 array['What did you build or make this week?', 'What do you want to make before you graduate?'])
on conflict (topic) do nothing;

-- ---------------------------------------------------------------------------
-- Demo students — fictional, flagged, discoverable (PRD §18)
-- Bands: 3 × 18-20 and 2 × 21-25. age_allowed (002) is same-band, so an
-- 18-20 viewer sees the 18-20 demos and a 21-25 viewer sees the other two.
-- The on_auth_user_created trigger (005) creates each profile row with
-- is_demo = true from raw_user_meta_data.
-- ---------------------------------------------------------------------------
insert into auth.users
  (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, raw_app_meta_data, created_at, updated_at, aud, role)
values
 ('d0000000-0000-4000-8000-000000000001', 'demo-maya@orbit.example', crypt('orbit-demo', gen_salt('bf')), now(), '{"is_demo": true}', '{}', now(), now(), 'authenticated', 'authenticated'),
 ('d0000000-0000-4000-8000-000000000002', 'demo-leo@orbit.example', crypt('orbit-demo', gen_salt('bf')), now(), '{"is_demo": true}', '{}', now(), now(), 'authenticated', 'authenticated'),
 ('d0000000-0000-4000-8000-000000000003', 'demo-amara@orbit.example', crypt('orbit-demo', gen_salt('bf')), now(), '{"is_demo": true}', '{}', now(), now(), 'authenticated', 'authenticated'),
 ('d0000000-0000-4000-8000-000000000004', 'demo-sofia@orbit.example', crypt('orbit-demo', gen_salt('bf')), now(), '{"is_demo": true}', '{}', now(), now(), 'authenticated', 'authenticated'),
 ('d0000000-0000-4000-8000-000000000005', 'demo-ken@orbit.example', crypt('orbit-demo', gen_salt('bf')), now(), '{"is_demo": true}', '{}', now(), now(), 'authenticated', 'authenticated')
on conflict (id) do nothing;

-- Create identity rows for demo users so password-based sign-in works.
-- Supabase GoTrue requires auth.identities rows for credential-based auth.
insert into auth.identities (id, user_id, provider, access_token, refresh_token, expires_in, token_changed_at, created_at, updated_at, hashed_password, email_confirmed_at, is_superuser, rule_name, identities_data, last_sign_in_at, current_sign_in_at, current_sign_in_ip, previous_sign_in_at)
values
 (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000001', 'email', null, null, null, null, now(), now(), crypt('orbit-demo', gen_salt('bf')), now(), false, 'default', '{}', now(), now(), null, now()),
 (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000002', 'email', null, null, null, null, now(), now(), crypt('orbit-demo', gen_salt('bf')), now(), false, 'default', '{}', now(), now(), null, now()),
 (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000003', 'email', null, null, null, null, now(), now(), crypt('orbit-demo', gen_salt('bf')), now(), false, 'default', '{}', now(), now(), null, now()),
 (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000004', 'email', null, null, null, null, now(), now(), crypt('orbit-demo', gen_salt('bf')), now(), false, 'default', '{}', now(), now(), null, now()),
 (gen_random_uuid(), 'd0000000-0000-4000-8000-000000000005', 'email', null, null, null, null, now(), now(), crypt('orbit-demo', gen_salt('bf')), now(), false, 'default', '{}', now(), now(), null, now())
on conflict (user_id) do nothing;

update public.profiles set
  display_name = 'Maya Chen', username = 'demo-maya',
  bio = 'Building tiny AI tools between lectures. Looking for people to ship side projects with.',
  age_band = '18-20', education_stage = 'university',
  country_code = 'GB', city_region = 'London',
  discover_local = true, discover_global = true,
  profile_visibility = 'public', discover_circles = true,
  onboarding_step = 9, onboarding_completed = true, is_demo = true
where id = 'd0000000-0000-4000-8000-000000000001';

update public.profiles set
  display_name = 'Leo Fischer', username = 'demo-leo',
  bio = 'Building a web app for my school''s music club. Writing short stories when the code doesn''t work.',
  age_band = '18-20', education_stage = 'high_school',
  country_code = 'DE', city_region = 'Berlin',
  discover_local = true, discover_global = true,
  profile_visibility = 'public', discover_circles = true,
  onboarding_step = 9, onboarding_completed = true, is_demo = true
where id = 'd0000000-0000-4000-8000-000000000002';

update public.profiles set
  display_name = 'Amara Okafor', username = 'demo-amara',
  bio = 'Data science major. I run a study group on weekends and want to find people who build, not just talk.',
  age_band = '21-25', education_stage = 'university',
  country_code = 'NG', city_region = 'Lagos',
  discover_local = true, discover_global = true,
  profile_visibility = 'public', discover_circles = true,
  onboarding_step = 9, onboarding_completed = true, is_demo = true
where id = 'd0000000-0000-4000-8000-000000000003';

update public.profiles set
  display_name = 'Sofia Rossi', username = 'demo-sofia',
  bio = 'Design student. I photograph the city and make posters for student events. Figma and Photoshop daily.',
  age_band = '18-20', education_stage = 'university',
  country_code = 'IT', city_region = 'Milan',
  discover_local = true, discover_global = true,
  profile_visibility = 'public', discover_circles = true,
  onboarding_step = 9, onboarding_completed = true, is_demo = true
where id = 'd0000000-0000-4000-8000-000000000004';

update public.profiles set
  display_name = 'Ken Tanaka', username = 'demo-ken',
  bio = 'Game jam regular. I also tinker with arduino and want to find a co-founder for a tiny studio.',
  age_band = '21-25', education_stage = 'other',
  country_code = 'JP', city_region = 'Tokyo',
  discover_local = true, discover_global = true,
  profile_visibility = 'public', discover_circles = true,
  onboarding_step = 9, onboarding_completed = true, is_demo = true
where id = 'd0000000-0000-4000-8000-000000000005';

-- Interests, ambitions, skills (demo → catalogue slugs). Overlaps are
-- deliberate: demo-maya and demo-leo share web-development + build-projects
-- so a new account's recommendations have something to match.
insert into user_interests (user_id, interest_id)
select u.uid::uuid, i.id from (values
  ('d0000000-0000-4000-8000-000000000001', 'artificial-intelligence'),
  ('d0000000-0000-4000-8000-000000000001', 'web-development'),
  ('d0000000-0000-4000-8000-000000000001', 'game-development'),
  ('d0000000-0000-4000-8000-000000000002', 'web-development'),
  ('d0000000-0000-4000-8000-000000000002', 'creative-writing'),
  ('d0000000-0000-4000-8000-000000000002', 'music'),
  ('d0000000-0000-4000-8000-000000000003', 'data-science'),
  ('d0000000-0000-4000-8000-000000000003', 'student-founders'),
  ('d0000000-0000-4000-8000-000000000003', 'artificial-intelligence'),
  ('d0000000-0000-4000-8000-000000000004', 'design'),
  ('d0000000-0000-4000-8000-000000000004', 'photography'),
  ('d0000000-0000-4000-8000-000000000004', 'digital-art'),
  ('d0000000-0000-4000-8000-000000000005', 'music'),
  ('d0000000-0000-4000-8000-000000000005', 'game-development'),
  ('d0000000-0000-4000-8000-000000000005', 'student-founders')
) as u(uid, slug)
join interests i on i.slug = u.slug
on conflict do nothing;

insert into user_ambitions (user_id, ambition_id)
select u.uid::uuid, a.id from (values
  ('d0000000-0000-4000-8000-000000000001', 'build-projects'),
  ('d0000000-0000-4000-8000-000000000001', 'learn-skills'),
  ('d0000000-0000-4000-8000-000000000002', 'build-projects'),
  ('d0000000-0000-4000-8000-000000000002', 'make-friends'),
  ('d0000000-0000-4000-8000-000000000003', 'find-collaborators'),
  ('d0000000-0000-4000-8000-000000000003', 'explore-careers'),
  ('d0000000-0000-4000-8000-000000000004', 'build-projects'),
  ('d0000000-0000-4000-8000-000000000004', 'learn-skills'),
  ('d0000000-0000-4000-8000-000000000005', 'find-collaborators'),
  ('d0000000-0000-4000-8000-000000000005', 'build-projects')
) as u(uid, slug)
join ambitions a on a.slug = u.slug
on conflict do nothing;

insert into user_skills (user_id, skill_id)
select u.uid::uuid, s.id from (values
  ('d0000000-0000-4000-8000-000000000001', 'python'),
  ('d0000000-0000-4000-8000-000000000001', 'react'),
  ('d0000000-0000-4000-8000-000000000002', 'javascript'),
  ('d0000000-0000-4000-8000-000000000002', 'html-css'),
  ('d0000000-0000-4000-8000-000000000003', 'python'),
  ('d0000000-0000-4000-8000-000000000003', 'sql'),
  ('d0000000-0000-4000-8000-000000000004', 'figma'),
  ('d0000000-0000-4000-8000-000000000004', 'photoshop'),
  ('d0000000-0000-4000-8000-000000000005', 'game-dev'),
  ('d0000000-0000-4000-8000-000000000005', 'arduino')
) as u(uid, slug)
join skills_cat s on s.slug = u.slug
on conflict do nothing;

-- One demo project each, so the profile "relevant projects" slot has content.
insert into projects (id, owner_id, title, description, visibility) values
 ('e0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 'Pocket LLM trainer', 'Trains a small model on my laptop, no GPU required.', 'public'),
 ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000002', 'Band practice app', 'Web app that schedules practice slots for a school band.', 'public'),
 ('e0000000-0000-4000-8000-000000000003', 'd0000000-0000-4000-8000-000000000003', 'Study-group planner', 'Groups students by topic and time, built for my club.', 'public'),
 ('e0000000-0000-4000-8000-000000000004', 'd0000000-0000-4000-8000-000000000004', 'Campus poster series', 'Poster design for student events, published each term.', 'public'),
 ('e0000000-0000-4000-8000-000000000005', 'd0000000-0000-4000-8000-000000000005', 'Game-jam robot', '2D robot game built for a weekend game jam.', 'public')
on conflict (id) do nothing;
