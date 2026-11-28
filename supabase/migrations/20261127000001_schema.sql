-- Written with Claude Code
-- Loom schema (BUILD_GUIDE section 7). Not applied yet: run with
-- `supabase db push` (or paste into the SQL editor) in Step 2.

-- Profile filled from Google and/or the pre-setup questions
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  first_name text not null,
  last_name text not null,
  email text,
  city text,
  country text,
  time_zone text default 'America/New_York',   -- IANA name
  grad_year int,
  start_term text,                             -- e.g. 2027, 'Fall 2027'
  is_international boolean,
  is_first_gen boolean,
  needs_aid boolean,
  remind_days_before int default 7,
  email_reminders boolean default false,
  warn_on_repeat boolean default true,
  onboarding_done boolean default false,
  tips_dismissed text[] default '{}',
  created_at timestamptz default now()
);

create table public.setup_state (
  user_id uuid primary key references public.profiles on delete cascade,
  step int not null default 1 check (step between 1 and 4),  -- 1 Schools, 2 Main essay, 3 Prompt map, 4 Stories by school (School view lives inside 4)
  done boolean not null default false,
  updated_at timestamptz default now()
);

-- Seed data
create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,            -- 'University of Pennsylvania'
  short_name text not null,      -- 'Penn'
  aliases text[] default '{}',   -- {'UPenn','Pennsylvania'}
  city text,
  state text,
  application text not null default 'common_app'
    check (application in ('common_app', 'own')),  -- 'own' = school's own application (e.g. MIT)
  deadline_at timestamptz not null   -- stored in UTC (11:59 pm Eastern -> 04:59 UTC next day)
);

create table public.school_prompts (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references public.schools on delete cascade,
  text text not null,
  word_limit int not null,
  added_by uuid references public.profiles on delete cascade  -- null = seed prompt; set = a student added it ("+ Add essay")
);

-- The student's list
create table public.student_schools (
  user_id uuid references public.profiles on delete cascade,
  school_id uuid references public.schools,
  in_main_essay boolean not null default true,  -- false = student took this school out of the main essay
  added_at timestamptz default now(),
  primary key (user_id, school_id)
);
-- A school with application = 'own' never gets the main essay, whatever in_main_essay says.

-- Prompt map
create table public.essay_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  name text not null,                  -- 'Why us?', 'Community', ...
  color_key text not null,             -- one of the six group colors
  needs_story boolean default true,    -- false for Short answers
  position int not null
);

create table public.prompt_placements (
  user_id uuid references public.profiles on delete cascade,
  prompt_id uuid references public.school_prompts,
  group_id uuid references public.essay_groups on delete set null,  -- null = Not grouped
  second_group_id uuid references public.essay_groups on delete set null,  -- set when 'In 2 groups'
  primary key (user_id, prompt_id)
);

-- Stories
create table public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  title text not null,
  kind text check (kind in ('essay','idea')) not null,
  body text not null,
  tags text[] not null check (cardinality(tags) >= 1),  -- at least one: 'Leadership','Family','Curiosity','Culture','Resilience','Creativity', or custom
  picture_key text,                  -- 'water','shop','teach','pagume','radio'
  picture_url text,                  -- Supabase Storage URL when uploaded
  created_at timestamptz default now()
);

-- Main essay (Common App personal statement), one per student
create table public.main_essay (
  user_id uuid primary key references public.profiles on delete cascade,
  common_app_prompt int check (common_app_prompt between 1 and 7),
  word_limit int not null default 650,
  story_id uuid references public.stories on delete set null
);

create table public.group_story (    -- story used by every school in the group
  group_id uuid primary key references public.essay_groups on delete cascade,
  story_id uuid references public.stories on delete set null
);

create table public.school_story_override ( -- one school uses a different story
  user_id uuid references public.profiles on delete cascade,
  group_id uuid references public.essay_groups on delete cascade,
  school_id uuid references public.schools,
  story_id uuid references public.stories on delete cascade,
  primary key (group_id, school_id)
);

-- Essays
create table public.essay_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  group_id uuid references public.essay_groups on delete cascade,  -- null = the main essay
  version_key text not null,     -- 'base', 'limit:150', 'school:<schoolId>', or 'main'
  body text default '',
  google_doc_url text,
  complete boolean default false,
  updated_at timestamptz default now(),
  unique nulls not distinct (user_id, group_id, version_key),
  -- The main essay draft is the only one without a group.
  check ((group_id is null) = (version_key = 'main'))
);

-- Email log so the daily job never sends the same reminder twice
create table public.reminders_sent (
  user_id uuid references public.profiles on delete cascade,
  school_id uuid references public.schools,
  sent_on date not null,
  primary key (user_id, school_id, sent_on)
);

-- Indexes for the foreign keys the app filters by
create index school_prompts_school_id_idx on public.school_prompts (school_id);
create index school_prompts_added_by_idx on public.school_prompts (added_by) where added_by is not null;
create index essay_groups_user_id_idx on public.essay_groups (user_id);
create index stories_user_id_idx on public.stories (user_id);
create index school_story_override_user_id_idx on public.school_story_override (user_id);
create index essay_drafts_user_id_idx on public.essay_drafts (user_id);
create index schools_name_lower_idx on public.schools (lower(name));
