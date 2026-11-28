-- Written with Claude Code
-- Row level security (BUILD_GUIDE section 7): a user can read and write only
-- their own rows. Seed tables are read-only for everyone. The service role
-- (used only in api/ functions) bypasses RLS.

alter table public.profiles              enable row level security;
alter table public.setup_state           enable row level security;
alter table public.schools               enable row level security;
alter table public.school_prompts        enable row level security;
alter table public.student_schools       enable row level security;
alter table public.essay_groups          enable row level security;
alter table public.prompt_placements     enable row level security;
alter table public.stories               enable row level security;
alter table public.group_story           enable row level security;
alter table public.school_story_override enable row level security;
alter table public.essay_drafts          enable row level security;
alter table public.reminders_sent        enable row level security;

-- Helper: does the signed-in user own this essay group?
-- security definer so it can read essay_groups without recursive policy checks.
create or replace function public.owns_group(gid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select gid is null
      or exists (select 1 from public.essay_groups g where g.id = gid and g.user_id = (select auth.uid()));
$$;
revoke all on function public.owns_group(uuid) from public;
grant execute on function public.owns_group(uuid) to authenticated;

-- Seed tables: anyone may read, nobody may write through the API.
create policy "schools are readable" on public.schools
  for select to anon, authenticated using (true);
create policy "school prompts are readable" on public.school_prompts
  for select to anon, authenticated using (true);

-- profiles: keyed by id
create policy "own profile" on public.profiles
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Tables keyed by user_id
create policy "own setup state" on public.setup_state
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own schools list" on public.student_schools
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own groups" on public.essay_groups
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own placements" on public.prompt_placements
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.owns_group(group_id)
    and public.owns_group(second_group_id)
  );

create policy "own stories" on public.stories
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- group_story has no user_id: ownership comes from the group (and the story).
create policy "own group story" on public.group_story
  for all to authenticated
  using (public.owns_group(group_id))
  with check (
    public.owns_group(group_id)
    and (story_id is null or exists (
      select 1 from public.stories s where s.id = story_id and s.user_id = (select auth.uid())
    ))
  );

create policy "own overrides" on public.school_story_override
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.owns_group(group_id)
    and exists (select 1 from public.stories s where s.id = story_id and s.user_id = (select auth.uid()))
  );

create policy "own drafts" on public.essay_drafts
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.owns_group(group_id));

-- reminders_sent: users may read their own log; only the cron job (service role) writes.
create policy "read own reminders" on public.reminders_sent
  for select to authenticated
  using (user_id = (select auth.uid()));
