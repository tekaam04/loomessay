// Written with Claude Code
// The browser's Supabase client. Uses only the public VITE_ variables (anon key);
// row level security decides what each signed-in user can read and write.
// The service role key and RESEND_API_KEY never appear in src/ (only in api/).
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if ((!url || !anonKey) && import.meta.env.MODE !== 'test') {
  console.error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Run `vercel env pull .env.local`.',
  );
}

export const supabase = createClient(
  url || 'http://localhost:54321',
  anonKey || 'missing-anon-key',
  {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  },
);

/** The signed-in user's access token, for calling our own api/ functions. */
export async function accessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
