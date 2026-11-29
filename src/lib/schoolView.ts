// Written with Claude Code
// School view (BUILD_GUIDE section 14): what one school learns about the
// student. "{School} reads N essays" counts every essay that needs a story,
// the main essay included. One row per tag used across the student's
// stories, one dot per essay (filled when that essay's story has the tag).
// Tags no essay shows are "Not shown", with a hint naming a story this school
// won't hear that has the tag. Loom never reads essays: tags are the only signal.
import { MAIN_COLUMN_ID, columnsForSchool, type GridData } from './repeats';
import type { Story } from './types';

/** Starting tags in the order the panel shows them; custom tags follow. */
export const TAG_ORDER = [
  'Leadership',
  'Family',
  'Curiosity',
  'Culture',
  'Resilience',
  'Creativity',
];

export interface SideRow {
  tag: string;
  /** One per essay; filled first so the count reads at a glance (Figma "Dots"). */
  dots: boolean[];
  shown: boolean;
  /** "Teaching my brothers", "Shop ledger, main essay", "Two stories", "Main essay". */
  label: string;
  /** "Pagume could show culture here" for a tag that isn't shown. */
  hint: string | null;
}

export interface SchoolView {
  /** Essays that need a story, main essay included. */
  essayCount: number;
  /** Story ids this school hears. */
  heard: Set<string>;
  /** Column ids this school asks for (short answers included). */
  columnIds: Set<string>;
  rows: SideRow[];
}

const COUNT_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const countStories = (n: number) => `${COUNT_WORDS[n] ?? n} stories`;

function sideLabel(stories: Story[], main: boolean): string {
  const parts: string[] = [];
  if (stories.length === 1) parts.push(stories[0]!.title);
  else if (stories.length > 1) parts.push(countStories(stories.length));
  if (main) parts.push(parts.length ? 'main essay' : 'Main essay');
  return parts.join(', ');
}

export function tagsInOrder(stories: Pick<Story, 'tags'>[]): string[] {
  const all = new Set(stories.flatMap((s) => s.tags));
  const known = TAG_ORDER.filter((t) => all.has(t));
  const custom = [...all].filter((t) => !TAG_ORDER.includes(t)).sort();
  return [...known, ...custom];
}

export function buildSchoolView(grid: GridData, schoolId: string, stories: Story[]): SchoolView {
  const byId = new Map(stories.map((s) => [s.id, s]));
  const columns = columnsForSchool(grid, schoolId);
  const essays = columns
    .filter((c) => c.needsStory)
    .map((c) => {
      const cell = grid.cells[schoolId]?.[c.id];
      const storyId = cell?.kind === 'story' ? cell.storyId : null;
      return { isMain: c.id === MAIN_COLUMN_ID, story: storyId ? byId.get(storyId) : undefined };
    });
  const heard = new Set(essays.flatMap((e) => (e.story ? [e.story.id] : [])));

  const rows = tagsInOrder(stories).map((tag): SideRow => {
    const hits = essays.filter((e) => e.story?.tags.includes(tag));
    const shown = hits.length > 0;
    const others = [...new Set(hits.filter((e) => !e.isMain).map((e) => e.story!))];
    const unused = shown
      ? undefined
      : stories.find((s) => s.tags.includes(tag) && !heard.has(s.id));
    return {
      tag,
      dots: essays.map((_, i) => i < hits.length),
      shown,
      label: shown
        ? sideLabel(
            others,
            hits.some((e) => e.isMain),
          )
        : 'Not shown',
      hint: unused ? `${unused.title} could show ${tag.toLowerCase()} here` : null,
    };
  });

  // Shown sides first (in tag order), then the ones this school doesn't see.
  rows.sort((a, b) => Number(b.shown) - Number(a.shown));

  return {
    essayCount: essays.length,
    heard,
    columnIds: new Set(columns.map((c) => c.id)),
    rows,
  };
}
