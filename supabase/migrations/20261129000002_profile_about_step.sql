-- Written with Claude Code
-- The furthest pre-setup question the student has reached (1-5), so a reload or
-- a new visit resumes at the same question (BUILD_GUIDE section 8).
alter table public.profiles
  add column about_step int not null default 1 check (about_step between 1 and 5);
