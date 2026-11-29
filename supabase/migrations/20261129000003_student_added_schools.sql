-- Written with Claude Code
-- Student-added schools ("Can't find your school?", BUILD_GUIDE section 10) and
-- seed schools whose prompts students add themselves.
--
-- schools.added_by          null = seed school; set = the student who added it.
-- schools.needs_student_prompts  true = Loom couldn't verify this school's prompts,
--                           so the seed has none and each student adds their own.
-- student_schools.no_supplement  the student said the school has no supplement
--                           (so its row stops asking for prompts).

alter table public.schools
  add column added_by uuid references public.profiles on delete cascade,
  add column needs_student_prompts boolean not null default false;

create index schools_added_by_idx on public.schools (added_by) where added_by is not null;

alter table public.student_schools
  add column no_supplement boolean not null default false;

-- A student's own school can be deleted; take its list row, placements,
-- overrides and reminder log with it.
alter table public.student_schools
  drop constraint student_schools_school_id_fkey,
  add constraint student_schools_school_id_fkey
    foreign key (school_id) references public.schools on delete cascade;
alter table public.prompt_placements
  drop constraint prompt_placements_prompt_id_fkey,
  add constraint prompt_placements_prompt_id_fkey
    foreign key (prompt_id) references public.school_prompts on delete cascade;
alter table public.school_story_override
  drop constraint school_story_override_school_id_fkey,
  add constraint school_story_override_school_id_fkey
    foreign key (school_id) references public.schools on delete cascade;
alter table public.reminders_sent
  drop constraint reminders_sent_school_id_fkey,
  add constraint reminders_sent_school_id_fkey
    foreign key (school_id) references public.schools on delete cascade;

-- ---------- Row level security ----------

-- schools: seed schools readable by everyone; a student's own schools only by them.
drop policy "schools are readable" on public.schools;
create policy "seed schools are readable" on public.schools
  for select to anon, authenticated
  using (added_by is null);
create policy "own added schools" on public.schools
  for all to authenticated
  using (added_by = (select auth.uid()))
  with check (added_by = (select auth.uid()));

-- school_prompts: a student may add prompts only to a school they can see
-- (a seed school or their own). RLS on schools applies inside the check.
drop policy "add own prompts" on public.school_prompts;
create policy "add own prompts" on public.school_prompts
  for insert to authenticated
  with check (
    added_by = (select auth.uid())
    and exists (select 1 from public.schools s where s.id = school_id)
  );
drop policy "edit own added prompts" on public.school_prompts;
create policy "edit own added prompts" on public.school_prompts
  for update to authenticated
  using (added_by = (select auth.uid()))
  with check (
    added_by = (select auth.uid())
    and exists (select 1 from public.schools s where s.id = school_id)
  );

-- student_schools: only schools the student can see.
drop policy "own schools list" on public.student_schools;
create policy "own schools list" on public.student_schools
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.schools s where s.id = school_id)
  );
