// Written with Claude Code
// Server-only helpers for api/ functions (files under api/_lib are not routes).
// The service role key bypasses RLS, so it must never be imported from src/.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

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

/** Calendar date (YYYY-MM-DD) of `date` in an IANA time zone. */
export function localDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Whole days from date string a to date string b (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export interface ReminderSchool {
  id: string;
  name: string;
  deadlineAt: string;
}

/** The student's schools, soonest deadline first. */
export async function studentSchools(userId: string): Promise<ReminderSchool[]> {
  const { data, error } = await admin()
    .from('student_schools')
    .select('schools(id, name, deadline_at)')
    .eq('user_id', userId);
  if (error) throw error;
  return (data ?? [])
    .map((r) => r.schools as unknown as { id: string; name: string; deadline_at: string } | null)
    .filter((s): s is { id: string; name: string; deadline_at: string } => !!s)
    .map((s) => ({ id: s.id, name: s.name, deadlineAt: s.deadline_at }))
    .sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt));
}
