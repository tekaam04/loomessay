-- Written with Claude Code
-- One essay version per school (BUILD_GUIDE sections 7 and 15, from user
-- testing): versions were one per word limit ('limit:150'); now every school
-- in a group has its own 'school:<schoolId>' draft, even when schools share a
-- limit. Each 'limit:N' draft becomes a 'school:<id>' draft (same text, Doc
-- link and complete flag) for every school on the student's list whose prompt
-- in that group has that limit; then the 'limit:N' drafts are removed.
--
-- A school that already has a 'school:<id>' draft (its own-story draft) keeps
-- it. A school with two prompts in one group takes the stricter (smaller)
-- limit's text, matching the editor's tab limit.

insert into public.essay_drafts (user_id, group_id, version_key, body, google_doc_url, complete, updated_at)
select distinct on (d.user_id, d.group_id, sp.school_id)
  d.user_id,
  d.group_id,
  'school:' || sp.school_id::text,
  d.body,
  d.google_doc_url,
  d.complete,
  d.updated_at
from public.essay_drafts d
join public.prompt_placements pp
  on pp.user_id = d.user_id and pp.group_id = d.group_id
join public.school_prompts sp
  on sp.id = pp.prompt_id
 and sp.word_limit = substring(d.version_key from length('limit:') + 1)::int
join public.student_schools ss
  on ss.user_id = d.user_id and ss.school_id = sp.school_id
where d.version_key like 'limit:%'
order by d.user_id, d.group_id, sp.school_id, sp.word_limit
on conflict (user_id, group_id, version_key) do nothing;

delete from public.essay_drafts where version_key like 'limit:%';
