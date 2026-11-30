// Written with Claude Code
// "Finding your prompts" (BUILD_GUIDE section 10): every prompt of the
// student's schools gets a prompt_placements row (group_id null = Not grouped).
// Placements already there keep their group. Placements of a school the
// student removed are kept too (not deleted), so adding the school back puts
// its prompts back in the same groups (see lib/schoolRemoval.ts).

export interface PromptRef {
  id: string;
  schoolId: string;
}

export interface PlacementChanges {
  /** Prompt ids to add as Not grouped. */
  add: string[];
}

export function placementChanges(
  schoolIds: string[],
  prompts: PromptRef[],
  placed: PromptRef[],
): PlacementChanges {
  const onList = new Set(schoolIds);
  const placedIds = new Set(placed.map((p) => p.id));
  return {
    add: prompts.filter((p) => onList.has(p.schoolId) && !placedIds.has(p.id)).map((p) => p.id),
  };
}
