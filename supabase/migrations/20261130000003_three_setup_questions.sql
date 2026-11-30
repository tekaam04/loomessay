-- Written with Claude Code
-- Sign-up is now 3 screens (BUILD_GUIDE section 8, from user testing): name,
-- city and country, reminders. The graduation year / start term screen and the
-- international / first-generation / financial aid screen are gone, with their
-- columns.
--
-- about_step (furthest question reached) moves to the new numbering: the old
-- screens 3 and 4 no longer exist, so a student who had reached 3, 4 or 5 is
-- now on 3 (Reminders), the next question they haven't answered.

alter table public.profiles drop constraint if exists profiles_about_step_check;
update public.profiles set about_step = 3 where about_step > 3;
alter table public.profiles
  add constraint profiles_about_step_check check (about_step between 1 and 3);

alter table public.profiles
  drop column grad_year,
  drop column start_term,
  drop column is_international,
  drop column is_first_gen,
  drop column needs_aid;
