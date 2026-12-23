-- seed.sql — Demo data for Orbit MVP (PRD §14, §17)
-- Idempotent: use insert ... on conflict do nothing

-- Sample interests (common student topics)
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

-- Sample ambitions
insert into ambitions (name, slug, category) values
('make-friends', 'make-friends', 'social'),
('build-projects', 'build-projects', 'creation'),
('learn-skills', 'learn-skills', 'growth'),
('explore-careers', 'explore-careers', 'career'),
('find-collaborators', 'find-collaborators', 'collaboration')
on conflict (slug) do nothing;

-- Sample skills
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

-- Seed demo circles (PRD §7)
insert into circles (topic, description, member_limit, age_eligibility, is_demo) values
('Student Founders', 'Discuss startup ideas, MVP building, and launching products as students', 5, 'all', true),
('AI Explorers', 'Learn AI/ML fundamentals, prompt engineering, and building AI projects', 5, 'all', true),
('Future Engineers', 'Share engineering challenges, projects, and career paths', 5, 'all', true),
('Creative Minds', 'Showcase art, writing, music, and creative projects', 5, 'all', true),
('Student Writers', 'Exchange stories, screenwriting tips, and creative writing', 5, 'all', true)
on conflict (topic) do nothing;

-- Note: Demo profiles must be created via Supabase Auth with email verification bypass
-- and linked via their auth.users.id. The app should mark them as is_demo=true during creation.