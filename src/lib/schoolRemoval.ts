// Written with Claude Code
// Removing a school from the list (BUILD_GUIDE section 10, from user testing):
// Remove asks first when the school has drafts, and shows an Undo toast. Nothing
// about the school is deleted: its prompts, placements and drafts stay saved, so
// adding it back (from Undo, or later from search, where a school the student
// added stays as "Added by you") restores it instead of starting over.
import type { EssayDraft } from './types';

/** The draft key for one school's version of an essay. */
export const schoolVersionKey = (schoolId: string) => `school:${schoolId}`;

/** How many of this school's essay drafts have any writing in them. */
export const schoolDraftCount = (
  drafts: Pick<EssayDraft, 'versionKey' | 'body'>[],
  schoolId: string,
) =>
  drafts.filter((d) => d.versionKey === schoolVersionKey(schoolId) && d.body.trim() !== '').length;

/** The confirm line for Remove, or null when the school has no drafts (remove at once). */
export function removeConfirmText(schoolName: string, draftCount: number): string | null {
  if (draftCount === 0) return null;
  const drafts = draftCount === 1 ? '1 draft' : `${draftCount} drafts`;
  return `${schoolName} has ${drafts}. They stay saved and come back if you add ${schoolName} again.`;
}

interface PlacementLike {
  promptId: string;
}

/**
 * Splits saved placements into the ones for schools on the list (shown
 * everywhere) and the ones parked for schools the student removed (kept so
 * re-adding the school restores its groups).
 */
export function splitPlacements<P extends PlacementLike>(
  placements: P[],
  prompts: { id: string; schoolId: string }[],
  listSchoolIds: string[],
): { active: P[]; parked: P[] } {
  const onList = new Set(listSchoolIds);
  const schoolOf = new Map(prompts.map((p) => [p.id, p.schoolId]));
  const active: P[] = [];
  const parked: P[] = [];
  for (const pl of placements) {
    const school = schoolOf.get(pl.promptId);
    (school && onList.has(school) ? active : parked).push(pl);
  }
  return { active, parked };
}
