-- Written with Claude Code
-- About 1,900 US four-year colleges and application rounds (Issues log #9,
-- BUILD_GUIDE sections 7 and 10).
--
-- schools.scorecard_id        College Scorecard unit id (IPEDS), used to merge reruns.
-- schools.deadline_at         now nullable: the Regular Decision date, or null when
--                             the school is rolling or Loom has no date (the student
--                             types one).
-- school_deadlines            one row per (school, round) that has a date.
-- student_schools.round       the round the student applies in (default Regular).
-- student_schools.custom_deadline_at  the date the student typed when their round
--                             has none.

create extension if not exists pg_trgm with schema extensions;

alter table public.schools
  add column scorecard_id int unique,
  alter column deadline_at drop not null;

create table public.school_deadlines (
  school_id uuid not null references public.schools on delete cascade,
  round text not null check (round in ('ed1', 'ed2', 'ea', 'ea2', 'rea', 'rd')),
  deadline_at timestamptz not null,   -- UTC; 11:59 pm Eastern unless the source says otherwise
  source_url text,
  verified_on date,
  primary key (school_id, round)
);

alter table public.school_deadlines enable row level security;
-- Seed table: readable wherever the school is (RLS on schools applies inside).
create policy "deadlines of visible schools" on public.school_deadlines
  for select to anon, authenticated
  using (exists (select 1 from public.schools s where s.id = school_id));

alter table public.student_schools
  add column round text not null default 'rd'
    check (round in ('ed1', 'ed2', 'ea', 'ea2', 'rea', 'rd')),
  add column custom_deadline_at timestamptz;

-- Search runs in the browser over the loaded table; these keep server-side
-- lookups by name, short name and alias fast too.
create index schools_name_trgm_idx on public.schools using gin (lower(name) extensions.gin_trgm_ops);
create index schools_short_name_trgm_idx on public.schools using gin (lower(short_name) extensions.gin_trgm_ops);
create index schools_aliases_idx on public.schools using gin (aliases);
