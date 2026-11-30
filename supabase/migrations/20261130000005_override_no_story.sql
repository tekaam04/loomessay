-- Written with Claude Code
-- "No story" in a Stories by school cell is an override row with a null
-- story_id (that school hears no story for that group). Allow it, as
-- group_story already does; a story given must still be the student's own.

drop policy "own overrides" on public.school_story_override;

create policy "own overrides" on public.school_story_override
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.owns_group(group_id)
    and (story_id is null or exists (
      select 1 from public.stories s where s.id = story_id and s.user_id = (select auth.uid())
    ))
  );
