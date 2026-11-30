// Written with Claude Code
// Server-only helpers for api/ functions (files under api/_lib are not routes).
// The service role key bypasses RLS, so it must never be imported from src/.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { isRound, roundDeadline, type RoundDeadlines } from '../../src/lib/rounds.js';

export function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

let adminClient: SupabaseClient | null = null;

/** Service-role Supabase client (bypasses RLS). */
export function admin(): SupabaseClient {
  adminClient ??= createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return adminClient;
}

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

export { daysBetween, localDate } from './reminderPlan.js';

export interface ReminderSchool {
  id: string;
  name: string;
  deadlineAt: string;
}

/** student_schools joined with the school and its round dates (STUDENT_SCHOOL_SELECT). */
type ListRow = Record<string, unknown>;

/** Everything needed to work out a listed school's deadline for the student's round. */
export const STUDENT_SCHOOL_SELECT =
  'in_main_essay, round, custom_deadline_at, schools(id, name, application, deadline_at, school_deadlines(round, deadline_at))';

/** The deadline for the round the student chose (lib/rounds), or null if they have none yet. */
export function listedDeadline(r: ListRow): string | null {
  const s = r.schools as ListRow | null;
  if (!s) return null;
  const deadlines: RoundDeadlines = {};
  for (const d of (s.school_deadlines as ListRow[] | null) ?? [])
    if (isRound(d.round)) deadlines[d.round] = new Date(d.deadline_at as string).toISOString();
  const iso = roundDeadline(
    {
      deadlineAt: s.deadline_at ? new Date(s.deadline_at as string).toISOString() : null,
      deadlines,
    },
    {
      round: isRound(r.round) ? r.round : 'rd',
      customDeadlineAt: (r.custom_deadline_at as string | null) ?? null,
    },
  );
  return iso ? new Date(iso).toISOString() : null;
}

/** The student's schools with a deadline for their round, soonest first. */
export async function studentSchools(userId: string): Promise<ReminderSchool[]> {
  const { data, error } = await admin()
    .from('student_schools')
    .select(STUDENT_SCHOOL_SELECT)
    .eq('user_id', userId);
  if (error) throw error;
  return ((data ?? []) as ListRow[])
    .flatMap((r) => {
      const s = r.schools as ListRow | null;
      const deadlineAt = listedDeadline(r);
      return s && deadlineAt ? [{ id: s.id as string, name: s.name as string, deadlineAt }] : [];
    })
    .sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt));
}
