// Written with Claude Code
// What is still open on Stories by school (BUILD_GUIDE section 12, "Finishing
// setup"): essays that still need a story and schools that hear a story twice.
// Students never have to clear these to finish setup; the bottom bar, the
// Finish setup dialog (and later Home and the sidebar) only report them.
import type { GridData } from './repeats';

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
