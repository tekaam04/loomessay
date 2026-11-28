// Written with Claude Code
// Data access for the Hello world page: one live row from Supabase (requirement 1).
// `schools` is a seed table that anyone, even signed out, may read (RLS).
import { supabase } from './supabase';

export interface HelloRow {
  id: string;
  name: string;
  city: string;
  state: string;
  promptCount: number;
  deadlineAt: string;
}

export async function fetchHelloRow(): Promise<HelloRow> {
  const { data, error } = await supabase
    .from('schools')
    .select('id, name, city, state, deadline_at, school_prompts(count)')
    .eq('short_name', 'Penn')
    .limit(1)
    .single();
  if (error) throw new Error(`Supabase: ${error.message}`);
  const counts = data.school_prompts as unknown as { count: number }[];
  return {
    id: data.id,
    name: data.name,
    city: data.city ?? '',
    state: data.state ?? '',
    promptCount: counts[0]?.count ?? 0,
    deadlineAt: data.deadline_at,
  };
}
