// Written with Claude Code
// Stories by school derived data (BUILD_GUIDE sections 7 and 12). Never
// stored; recomputed from the store on every change (it is a few loops over
// ~20 schools and ~8 columns, well under the 100 ms budget).
//
// - Columns: the fixed Main essay column first, then the essay groups.
// - Cells: only where a school asks for that column's essay.
// - Effective story for (school, group) = override, else the group's story.
// - Same story twice: one school hears the same story in two or more columns
//   that need a story, the main essay included (Short answers excluded).
import { mainEssayStatus } from './mainEssay';
import type {
  EssayGroup,
  MainEssay,
  PromptPlacement,
  School,
  SchoolStoryOverride,
  StudentSchool,
} from './types';

export const MAIN_COLUMN_ID = 'main';

export interface GridInput {
  /** The student's schools in row order (soonest deadline first). */
  schools: Pick<School, 'id' | 'shortName' | 'application'>[];
  list: StudentSchool[];
  groups: EssayGroup[];
  prompts: { id: string; schoolId: string }[];
  placements: PromptPlacement[];
  mainEssay: Pick<MainEssay, 'storyId'> | null;
  groupStory: Record<string, string | null>;
  overrides: SchoolStoryOverride[];
}

export interface GridColumn {
  /** MAIN_COLUMN_ID or a group id. */
  id: string;
  name: string;
  isMain: boolean;
  needsStory: boolean;
  group: EssayGroup | null;
  /** The column's story: the main essay story or the group's story. */
  storyId: string | null;
  /** The stories this column's schools hear, in row order, each once (header pictures). */
  usedStoryIds: string[];
}

export type GridCell =
  | { kind: 'none' }
  /** Own-application school in the Main essay column. */
  | { kind: 'own-app' }
  /** Short answers: no story. */
  | { kind: 'short' }
  | { kind: 'story'; storyId: string | null; override: boolean; repeat: boolean };

export interface Repeat {
  schoolId: string;
  storyId: string;
  /** The columns where that school hears it (main essay first). */
  columnIds: string[];
}

export interface GridData {
  columns: GridColumn[];
  /** cells[schoolId][columnId] */
  cells: Record<string, Record<string, GridCell>>;
  repeats: Repeat[];
  /** Schools with at least one repeat. */
  repeatSchoolIds: Set<string>;
}

/**
 * Group id -> the school ids with a prompt placed in it. A prompt in 2 groups
 * counts in its first group (group_id) only; an ungrouped prompt is left out
 * (BUILD_GUIDE section 11, "Leaving with prompts not grouped").
 */
export function schoolsByGroup(input: Pick<GridInput, 'prompts' | 'placements'>) {
  const schoolOf = new Map(input.prompts.map((p) => [p.id, p.schoolId]));
  const out = new Map<string, Set<string>>();
  const add = (groupId: string | null, schoolId: string | undefined) => {
    if (!groupId || !schoolId) return;
    if (!out.has(groupId)) out.set(groupId, new Set());
    out.get(groupId)!.add(schoolId);
  };
  for (const pl of input.placements) {
    const schoolId = schoolOf.get(pl.promptId);
    add(pl.groupId, schoolId);
  }
  return out;
}

export function buildGrid(input: GridInput): GridData {
  const bySchool = schoolsByGroup(input);
  // A group with no prompts yet gets no column.
  const groups = [...input.groups]
    .filter((g) => bySchool.has(g.id))
    .sort((a, b) => a.position - b.position);
  const overrideOf = new Map(input.overrides.map((o) => [`${o.groupId}:${o.schoolId}`, o.storyId]));
  const mainStory = input.mainEssay?.storyId ?? null;

  const columns: GridColumn[] = [
    {
      id: MAIN_COLUMN_ID,
      name: 'Main essay',
      isMain: true,
      needsStory: true,
      group: null,
      storyId: mainStory,
      usedStoryIds: [],
    },
    ...groups.map((g) => {
      const groupStory = input.groupStory[g.id] ?? null;
      return {
        id: g.id,
        name: g.name,
        isMain: false,
        needsStory: g.needsStory,
        group: g,
        storyId: g.needsStory ? groupStory : null,
        usedStoryIds: [] as string[],
      };
    }),
  ];

  const cells: GridData['cells'] = {};
  const repeats: Repeat[] = [];

  for (const school of input.schools) {
    const row: Record<string, GridCell> = {};
    const used = new Map<string, string[]>();
    const hear = (columnId: string, storyId: string | null) => {
      if (storyId) used.set(storyId, [...(used.get(storyId) ?? []), columnId]);
    };

    const main = mainEssayStatus(school, input.list);
    if (main === 'own') row[MAIN_COLUMN_ID] = { kind: 'own-app' };
    else if (main === 'taken-out') row[MAIN_COLUMN_ID] = { kind: 'none' };
    else {
      row[MAIN_COLUMN_ID] = { kind: 'story', storyId: mainStory, override: false, repeat: false };
      hear(MAIN_COLUMN_ID, mainStory);
    }

    for (const g of groups) {
      if (!bySchool.get(g.id)?.has(school.id)) row[g.id] = { kind: 'none' };
      else if (!g.needsStory) row[g.id] = { kind: 'short' };
      else {
        // An override with a null story is "No story" for that school.
        const key = `${g.id}:${school.id}`;
        const groupStory = input.groupStory[g.id] ?? null;
        const storyId = overrideOf.has(key) ? (overrideOf.get(key) ?? null) : groupStory;
        row[g.id] = {
          kind: 'story',
          storyId,
          override: storyId !== groupStory,
          repeat: false,
        };
        hear(g.id, storyId);
      }
    }

    for (const [storyId, columnIds] of used) {
      if (columnIds.length < 2) continue;
      repeats.push({ schoolId: school.id, storyId, columnIds });
      for (const c of columnIds) {
        const cell = row[c];
        if (cell?.kind === 'story') row[c] = { ...cell, repeat: true };
      }
    }
    cells[school.id] = row;
    for (const c of columns) {
      const cell = row[c.id];
      if (cell?.kind === 'story' && cell.storyId && !c.usedStoryIds.includes(cell.storyId))
        c.usedStoryIds.push(cell.storyId);
    }
  }

  return { columns, cells, repeats, repeatSchoolIds: new Set(repeats.map((r) => r.schoolId)) };
}

/** Columns this school reads (cells that exist), main essay first. */
export const columnsForSchool = (grid: GridData, schoolId: string) =>
  grid.columns.filter((c) => {
    const k = grid.cells[schoolId]?.[c.id]?.kind;
    return k === 'story' || k === 'short';
  });

/** "Fixed. Penn now hears two different stories." for the first school a change fixed. */
export function fixedMessage(
  before: GridData,
  after: GridData,
  shortName: (schoolId: string) => string,
): string | null {
  for (const id of before.repeatSchoolIds) {
    if (!after.repeatSchoolIds.has(id))
      return `Fixed. ${shortName(id)} now hears two different stories.`;
  }
  return null;
}
