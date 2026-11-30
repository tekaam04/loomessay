// Written with Claude Code
// The one place prompts are listed and counted for the student's schools
// (BUILD_GUIDE section 11). The Prompt groups pill ("37 prompts from 18
// schools"), the bottom bar ("37 prompts → 6 essays"), each school's
// "N prompts" in By school view and the Schools pages all read from here, so
// seed prompts and student-added prompts are counted the same way.
//
// A prompt of a school on the list with no prompt_placements row yet (the row
// is still saving, or a save failed) still counts and shows as Not grouped,
// so a missing row can never hide a prompt or make the counts disagree.

export interface PromptRef {
  id: string;
  schoolId: string;
  /** null = seed prompt; a user id = the student added it. */
  addedBy?: string | null;
}

export interface PlacementRef {
  promptId: string;
  groupId: string | null;
  secondGroupId: string | null;
}

export interface ListedPrompt<P extends PromptRef> {
  prompt: P;
  placement: PlacementRef;
}

/** "Not grouped": the placement a prompt has before it has a row. */
export const notGrouped = (promptId: string): PlacementRef => ({
  promptId,
  groupId: null,
  secondGroupId: null,
});

/**
 * Every prompt of the listed schools with its placement, in list order
 * (school order as given, then seed prompts before student-added ones).
 */
export function promptsOnList<P extends PromptRef>(
  schoolIds: string[],
  prompts: P[],
  placements: PlacementRef[],
): ListedPrompt<P>[] {
  const order = new Map(schoolIds.map((id, i) => [id, i]));
  const placed = new Map(placements.map((p) => [p.promptId, p]));
  return prompts
    .map((prompt, i) => ({ prompt, i }))
    .filter(({ prompt }) => order.has(prompt.schoolId))
    .sort(
      (a, b) =>
        order.get(a.prompt.schoolId)! - order.get(b.prompt.schoolId)! ||
        Number(!!a.prompt.addedBy) - Number(!!b.prompt.addedBy) ||
        a.i - b.i,
    )
    .map(({ prompt }) => ({ prompt, placement: placed.get(prompt.id) ?? notGrouped(prompt.id) }));
}

/** Prompts per school id, seed and student-added alike. */
export function promptCountBySchool(prompts: PromptRef[]): Map<string, number> {
  const n = new Map<string, number>();
  for (const p of prompts) n.set(p.schoolId, (n.get(p.schoolId) ?? 0) + 1);
  return n;
}

/** "37 prompts from 18 schools" */
export function promptsFromSchoolsLabel(prompts: number, schools: number): string {
  return `${prompts} ${prompts === 1 ? 'prompt' : 'prompts'} from ${schools} ${
    schools === 1 ? 'school' : 'schools'
  }`;
}

/** "3 prompts" (a school's count in By school view). */
export const promptsLabel = (n: number) => `${n} ${n === 1 ? 'prompt' : 'prompts'}`;
