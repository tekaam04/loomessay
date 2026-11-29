-- Written with Claude Code
-- Where each seed prompt was checked, and when. Student-added prompts leave both null.
alter table public.school_prompts
  add column source_url text,   -- the school's official page the text and word limit were checked against
  add column verified_on date;  -- day the prompt was confirmed there; null = couldn't verify
