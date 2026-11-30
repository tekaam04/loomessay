-- Written with Claude Code
-- Paste a full essay / Just an idea keep their own text (BUILD_GUIDE sections 7
-- and 13): stories.body is the full essay, stories.idea is the idea. Switching
-- sides never loses work; kind is the side showing when the story was saved.

alter table public.stories
  add column if not exists idea text not null default '';

-- Idea stories saved before this kept their text in body: move it across.
update public.stories
set idea = body, body = ''
where kind = 'idea' and idea = '' and body <> '';
