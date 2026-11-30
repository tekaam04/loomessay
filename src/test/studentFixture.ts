// Written with Claude Code
// Test fixture: the demo student's rows in the student store, built from the
// mock data, so pages render without Supabase.
import { useStudentStore, type CatalogSchool } from '@/app/studentStore';
import {
  demoDrafts,
  demoGroupStory,
  demoGroups,
  demoOverrides,
  demoMainEssay,
  demoPlacements,
  schoolPrompts,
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
    presortBefore: null,
    catalog: mockCatalog,
    list: fresh ? [] : demoStudentSchools.map((s) => ({ ...s, noSupplement: false })),
    prompts: schoolPrompts.map((p) => ({
      id: p.id,
      schoolId: p.schoolId,
      text: p.text,
      wordLimit: p.wordLimit,
      addedBy: null,
    })),
    placements: fresh ? [] : demoPlacements.map((pl) => ({ ...pl })),
    parkedPlacements: [],
    groups: fresh ? [] : demoGroups.map((g) => ({ ...g })),
    mainEssay: fresh ? null : { ...demoMainEssay },
    stories: fresh ? [] : demoStories.map((s) => ({ ...s })),
    groupStory: fresh ? {} : { ...demoGroupStory },
    overrides: fresh ? [] : demoOverrides.map((o) => ({ ...o })),
    drafts: fresh
      ? []
      : demoDrafts.map((d) => ({
          groupId: d.groupId,
          versionKey: d.versionKey,
          body: d.body,
          googleDocUrl: d.googleDocUrl,
          complete: d.complete,
        })),
  });
}
