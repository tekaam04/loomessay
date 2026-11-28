// Written with Claude Code
// Shared helpers for the local database scripts (never bundled into the app).
// Run with `tsx --env-file=.env.local`, which loads the Vercel-pulled variables.
import postgres from 'postgres';
import { createClient } from '@supabase/supabase-js';

export function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name}. Run \`vercel env pull .env.local\` first.`);
  return v;
}

/** Direct Postgres connection (session pooler) without Vercel's extra query params. */
export function db() {
  const url = need('POSTGRES_URL_NON_POOLING').split('?')[0]!;
  return postgres(url, { ssl: 'require', max: 1, onnotice: () => {} });
}

/** Service-role client: bypasses RLS. Scripts and api/ only. */
export function admin() {
  return createClient(need('SUPABASE_URL'), need('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
