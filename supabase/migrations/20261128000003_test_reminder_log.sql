-- Written with Claude Code
-- Log of "Send a test reminder" emails, used to rate-limit them to 3 per hour
-- (BUILD_GUIDE section 15a). Only api/reminders/test.ts (service role) touches it:
-- RLS is on with no policies, so the browser can neither read nor write it.

create table public.test_reminders_sent (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  sent_at timestamptz not null default now()
);
create index test_reminders_sent_user_time_idx on public.test_reminders_sent (user_id, sent_at desc);
alter table public.test_reminders_sent enable row level security;
