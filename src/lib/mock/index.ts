// Written with Claude Code
// Read helpers over the local mock data. Pages import from here so the
// Supabase swap (Step 2) only touches this module and src/lib/data.ts.
import {
  demoDrafts,
  demoGroupStory,
  demoGroups,
  demoMainEssay,
  demoOverrides,
  demoPlacements,
  demoSchoolIds,
  demoStories,
  demoStudentSchools,
} from './demo';
import { schoolPrompts, schools } from './schools';

export * from './demo';
export { schoolPrompts, schools };

export const schoolById = (id: string | undefined) => schools.find((s) => s.id === id);
export const groupById = (id: string | undefined) => demoGroups.find((g) => g.id === id);

export const promptsForSchool = (schoolId: string) =>
  schoolPrompts.filter((p) => p.schoolId === schoolId);

/** The demo student's schools, soonest deadline first (ties by name). */
export const studentSchools = () =>
  schools
    .filter((s) => demoSchoolIds.includes(s.id))
    .sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt) || a.name.localeCompare(b.name));

export const studentPrompts = () => schoolPrompts.filter((p) => demoSchoolIds.includes(p.schoolId));

export const promptsInGroup = (groupId: string) => {
  const ids = new Set(
    demoPlacements
      .filter((pl) => pl.groupId === groupId || pl.secondGroupId === groupId)
      .map((pl) => pl.promptId),
  );
  return schoolPrompts.filter((p) => ids.has(p.id));
};

/** "See it as a school" opens the school that reads the most essays (ties: earliest deadline). */
export const defaultSchoolViewId = () => {
  const list = studentSchools();
  const essays = (id: string) => essaysForSchool(id).filter((g) => g.needsStory).length;
  let best = list[0];
  for (const s of list) {
    if (best && essays(s.id) > essays(best.id)) best = s;
  }
  return best?.id ?? 'none';
};

export const storyById = (id: string | null | undefined) => demoStories.find((s) => s.id === id);

/** Groups this school asks for (via its placed prompts), in group order. */
export const groupsForSchool = (schoolId: string) => {
  const promptIds = new Set(promptsForSchool(schoolId).map((p) => p.id));
  const groupIds = new Set<string>();
  for (const pl of demoPlacements) {
    if (!promptIds.has(pl.promptId)) continue;
    if (pl.groupId) groupIds.add(pl.groupId);
    if (pl.secondGroupId) groupIds.add(pl.secondGroupId);
  }
  return demoGroups.filter((g) => groupIds.has(g.id));
};

/** Effective story for (school, group): the main essay's story for 'main', else the override, else the group story. */
export const effectiveStoryId = (schoolId: string, groupId: string) =>
  groupId === MAIN_GROUP_ID
    ? demoMainEssay.storyId
    : (demoOverrides.find((o) => o.schoolId === schoolId && o.groupId === groupId)?.storyId ??
      demoGroupStory[groupId] ??
      null);

/** Schools whose prompts are placed in this group. */
export const schoolsInGroup = (groupId: string) => {
  const ids = new Set(promptsInGroup(groupId).map((p) => p.schoolId));
  return studentSchools().filter((s) => ids.has(s.id));
};

/** Essay state for the Essays list: complete, drafting or not started. */
export const essayState = (groupId: string): 'complete' | 'drafting' | 'not-started' => {
  const drafts = demoDrafts.filter((d) => d.groupId === groupId);
  if (drafts.length === 0 || drafts.every((d) => !d.body.trim())) return 'not-started';
  return drafts.every((d) => d.complete) ? 'complete' : 'drafting';
};

// ---- Main essay (BUILD_GUIDE section 7, derived values) ----

/** The main essay acts like a fixed extra group with this id. */
export const MAIN_GROUP_ID = 'main';

export type MainEssayStatus = 'reads' | 'own' | 'taken-out';

/**
 * Whether a school reads the main essay. An own-application school never does;
 * otherwise it's student_schools.in_main_essay. Pass `inMain` to use unsaved
 * page state instead of the mock rows.
 */
export const mainEssayStatus = (
  schoolId: string,
  inMain: (id: string) => boolean = (id) =>
    demoStudentSchools.find((s) => s.schoolId === id)?.inMainEssay ?? true,
): MainEssayStatus => {
  if (schoolById(schoolId)?.application === 'own') return 'own';
  return inMain(schoolId) ? 'reads' : 'taken-out';
};

/** Main essay schools: Common App schools still in the main essay. */
export const mainEssaySchools = () =>
  studentSchools().filter((s) => mainEssayStatus(s.id) === 'reads');

/** Common App schools on the list (the "of N" in "16 of 17 schools"). */
export const commonAppSchools = () =>
  studentSchools().filter((s) => s.application === 'common_app');

/** Schools not reading the main essay, with the reason shown in the UI. */
export const notReadingMainEssay = () =>
  studentSchools()
    .map((school) => ({ school, status: mainEssayStatus(school.id) }))
    .filter((x) => x.status !== 'reads')
    .map(({ school, status }) => ({
      school,
      reason: status === 'own' ? 'own application' : 'taken out',
    }));

/** The fixed Main essay "group", shaped like an essay group for the grid. */
export const mainEssayGroup = {
  id: MAIN_GROUP_ID,
  name: 'Main essay',
  needsStory: true,
} as const;

/** Every essay a school reads: the main essay first (if it reads it), then its groups. */
export const essaysForSchool = (schoolId: string) => [
  ...(mainEssayStatus(schoolId) === 'reads' ? [mainEssayGroup] : []),
  ...groupsForSchool(schoolId),
];
