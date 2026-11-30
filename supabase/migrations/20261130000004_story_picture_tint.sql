-- Written with Claude Code
-- Once a student has used all five story pictures, a new story reuses one in
-- another picture's colors so no two stories look the same. picture_tint is
-- that other picture's key ('water','shop','teach','pagume','radio'); null =
-- the picture's own colors.

alter table public.stories
  add column if not exists picture_tint text;
