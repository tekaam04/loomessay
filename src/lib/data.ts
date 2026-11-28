// Written with Claude Code
// Data access for the Hello world page. Reads the local mock today; in Step 2
// this becomes a Supabase query (`supabase.from('schools').select().limit(1)`).
import { promptsForSchool, studentSchools } from './mock';

export interface HelloRow {
  id: string;
  name: string;
  city: string;
  state: string;
  promptCount: number;
  deadlineAt: string;
}

export async function fetchHelloRow(): Promise<HelloRow> {
  const school = studentSchools()[0];
  if (!school) throw new Error('No schools in the mock data');
  return {
    id: school.id,
    name: school.name,
    city: school.city,
    state: school.state,
    promptCount: promptsForSchool(school.id).length,
    deadlineAt: school.deadlineAt,
  };
}
