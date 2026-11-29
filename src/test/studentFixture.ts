// Written with Claude Code
// Test fixture: the demo student's rows in the student store, built from the
// mock data, so pages render without Supabase.
import { useStudentStore, type CatalogSchool } from '@/app/studentStore';
import {
  demoMainEssay,
  demoProfile,
  demoStories,
  demoStudentSchools,
  promptsForSchool,
  schools,
} from '@/lib/mock';
import { sortByDeadline } from '@/lib/schoolSearch';

export const mockCatalog: CatalogSchool[] = sortByDeadline(
  schools.map((s) => ({ ...s, promptCount: promptsForSchool(s.id).length })),
);

/** Load the demo student (or an empty list with `fresh`) into the student store. */
export function seedStudentStore({ fresh = false, userId = demoProfile.id } = {}) {
  useStudentStore.setState({
    loadedFor: userId,
    loadError: false,
    catalog: mockCatalog,
    list: fresh ? [] : demoStudentSchools.map((s) => ({ ...s })),
    mainEssay: fresh ? null : { ...demoMainEssay },
    stories: fresh ? [] : demoStories.map((s) => ({ ...s })),
  });
}
