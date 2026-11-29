// Written with Claude Code
// What is still open in setup. Students never have to clear these to move on;
// the bottom bars, the Continue / Finish setup dialogs (and later Home and the
// sidebar) only report them.
// - Prompt groups (section 11, "Leaving with prompts not grouped"): prompts not
//   in a group and prompts in 2 groups. A prompt in 2 groups counts in its
//   first group (group_id) everywhere else; an ungrouped prompt is left out.
// - Stories by school (section 12, "Finishing setup"): essays that still need
//   a story and schools that hear a story twice.
import type { GridData } from './repeats';
import type { PromptPlacement } from './types';

// ---------- Prompt groups ----------

export interface PromptOpenItems {
  total: number;
  /** In no group (group_id null). */
  notGrouped: number;
  /** group_id and second_group_id both set. */
  inTwoGroups: number;
  /** In at least one group: Continue to stories needs one. */
  grouped: number;
  /** Groups holding at least one prompt by its first group: the "6 essays". */
  essays: number;
}

export function promptOpenItems(placements: PromptPlacement[]): PromptOpenItems {
  const first = placements.map((p) => p.groupId).filter((g): g is string => !!g);
  return {
    total: placements.length,
    notGrouped: placements.length - first.length,
    inTwoGroups: placements.filter((p) => p.groupId && p.secondGroupId).length,
    grouped: first.length,
    essays: new Set(first).size,
  };
}

export const canContinueFromPromptGroups = (o: PromptOpenItems) => o.grouped > 0;
export const hasOpenPrompts = (o: PromptOpenItems) => o.notGrouped > 0 || o.inTwoGroups > 0;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Bottom bar: "37 prompts → 6 essays, 5 not grouped, 1 in 2 groups". */
export function promptGroupsStatus(o: PromptOpenItems): string {
  if (o.total === 0) return 'No prompts yet';
  if (o.grouped === 0) return 'Group a prompt to continue';
  const parts = [`${count(o.total, 'prompt', 'prompts')} → ${count(o.essays, 'essay', 'essays')}`];
  if (o.notGrouped) parts.push(`${o.notGrouped} not grouped`);
  if (o.inTwoGroups) parts.push(`${o.inTwoGroups} in 2 groups`);
  return parts.join(', ');
}

/** Continue dialog: at most two lines. */
export function openPromptLines(o: PromptOpenItems): string[] {
  const lines: string[] = [];
  if (o.notGrouped)
    lines.push(`${count(o.notGrouped, "prompt isn't", "prompts aren't")} in a group yet.`);
  if (o.inTwoGroups) lines.push(`${count(o.inTwoGroups, 'prompt is', 'prompts are')} in 2 groups.`);
  return lines;
}

// ---------- Stories by school ----------

export interface OpenItems {
  /**
   * Essays (the Main essay column or a group that needs a story) where at
   * least one school still has an empty cell. An essay is written once for
   * all its schools, so an empty column counts as one.
   */
  essaysNeedingStory: number;
  /** Schools that hear the same story in two essays. */
  schoolsWithRepeat: number;
  /** Any cell on the grid has a story (the main essay story counts). Finish setup needs this. */
  hasAnyStory: boolean;
  /** The first school with a repeat, for "Penn hears one story twice." */
  firstRepeatSchoolId: string | null;
}

export function openItems(grid: GridData): OpenItems {
  let essaysNeedingStory = 0;
  let hasAnyStory = false;
  for (const column of grid.columns) {
    if (!column.needsStory) continue;
    let empty = false;
    for (const row of Object.values(grid.cells)) {
      const cell = row[column.id];
      if (cell?.kind !== 'story') continue;
      if (cell.storyId) hasAnyStory = true;
      else empty = true;
    }
    if (empty) essaysNeedingStory++;
  }
  return {
    essaysNeedingStory,
    schoolsWithRepeat: grid.repeatSchoolIds.size,
    hasAnyStory,
    firstRepeatSchoolId: grid.repeats[0]?.schoolId ?? null,
  };
}

export const hasOpenItems = (o: OpenItems) => o.essaysNeedingStory > 0 || o.schoolsWithRepeat > 0;

const essays = (n: number) => `${n} ${n === 1 ? 'essay needs' : 'essays need'} a story`;
const schools = (n: number) => `${n} ${n === 1 ? 'school hears' : 'schools hear'} a story twice`;

/** Bottom bar: "3 essays need a story", "1 school hears a story twice", both, or "All essays have a story". */
export function openItemsStatus(o: OpenItems): string {
  const parts: string[] = [];
  if (o.essaysNeedingStory) parts.push(essays(o.essaysNeedingStory));
  if (o.schoolsWithRepeat) parts.push(schools(o.schoolsWithRepeat));
  return parts.length ? parts.join(', ') : 'All essays have a story';
}

/** Finish setup dialog: at most two lines, e.g. "3 essays still need a story." "Penn hears one story twice." */
export function openItemsLines(o: OpenItems, shortName: (schoolId: string) => string): string[] {
  const lines: string[] = [];
  const n = o.essaysNeedingStory;
  if (n) lines.push(`${n} ${n === 1 ? 'essay still needs' : 'essays still need'} a story.`);
  if (o.schoolsWithRepeat === 1 && o.firstRepeatSchoolId)
    lines.push(`${shortName(o.firstRepeatSchoolId)} hears one story twice.`);
  else if (o.schoolsWithRepeat > 1) lines.push(`${schools(o.schoolsWithRepeat)}.`);
  return lines;
}
