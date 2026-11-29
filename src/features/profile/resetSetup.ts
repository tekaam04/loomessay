// Written with Claude Code
// "Reset demo" (BUILD_GUIDE section 9): deletes the signed-in user's setup data
// so setup can be tried from scratch. The profile itself is kept. Row level
// security limits every delete to the user's own rows.
import { supabase } from '@/lib/supabase';

/** Child tables first, so no foreign key blocks a delete. */
const USER_TABLES = [
  'essay_drafts',
  'school_story_override',
  'prompt_placements',
  'main_essay',
  'essay_groups', // group_story goes with it (on delete cascade)
  'stories',
  'student_schools',
] as const;

export async function resetSetupData(userId: string): Promise<void> {
  for (const table of USER_TABLES) {
    const { error } = await supabase.from(table).delete().eq('user_id', userId);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  // Prompts the student added ("+ Add essay").
  const { error } = await supabase.from('school_prompts').delete().eq('added_by', userId);
  if (error) throw new Error(`school_prompts: ${error.message}`);
}

/** Reset demo shows for the demo account, or anywhere with ?demo=1. */
export const showResetDemo = (
  email: string | null | undefined,
  search: string,
  demoEmail: string,
) => email === demoEmail || new URLSearchParams(search).get('demo') === '1';
