// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  MAIN_COLUMN_ID as MAIN,
  buildGrid,
  columnsForSchool,
  fixedMessage,
  gridStatus,
  schoolReadingMost,
  type GridInput,
} from './repeats';
import type { EssayGroup } from './types';

const group = (id: string, position: number, needsStory = true): EssayGroup => ({
  id,
  name: id,
  colorKey: 'why',
  needsStory,
  position,
});

/** Figma's demo, trimmed: Duke, Penn, MIT (own application), Bates (taken out). */
function demo(patch: Partial<GridInput> = {}): GridInput {
  const asks: Record<string, string[]> = {
    duke: ['why', 'community', 'short'],
    penn: ['community', 'intellectual'],
    mit: ['why', 'intellectual', 'short'],
    bates: ['why'],
  };
  const prompts = Object.entries(asks).flatMap(([schoolId, gs]) =>
    gs.map((g) => ({ id: `${schoolId}-${g}`, schoolId, groupId: g })),
  );
  return {
    schools: [
      { id: 'duke', shortName: 'Duke', application: 'common_app' },
      { id: 'penn', shortName: 'Penn', application: 'common_app' },
      { id: 'mit', shortName: 'MIT', application: 'own' },
      { id: 'bates', shortName: 'Bates', application: 'common_app' },
    ],
    list: [
      { schoolId: 'duke', inMainEssay: true },
      { schoolId: 'penn', inMainEssay: true },
      { schoolId: 'mit', inMainEssay: true },
      { schoolId: 'bates', inMainEssay: false },
    ],
    groups: [
      group('why', 0),
      group('community', 1),
      group('intellectual', 2),
      group('short', 3, false),
    ],
    prompts,
    placements: prompts.map((p) => ({ promptId: p.id, groupId: p.groupId, secondGroupId: null })),
    mainEssay: { storyId: 'radio' },
    groupStory: { why: 'water', community: 'teach', intellectual: 'notebook' },
    overrides: [],
    ...patch,
  };
}

describe('buildGrid: columns and cells', () => {
  const grid = buildGrid(demo());

  it('puts the Main essay column first, then groups by position', () => {
    expect(grid.columns.map((c) => c.id)).toEqual([
      MAIN,
      'why',
      'community',
      'intellectual',
      'short',
    ]);
    expect(grid.columns[0]).toMatchObject({ isMain: true, storyId: 'radio' });
    expect(grid.columns.at(-1)).toMatchObject({ needsStory: false, storyId: null });
  });

  it('main essay: a cell for main essay schools, own app for MIT, none for taken-out Bates', () => {
    expect(grid.cells.duke![MAIN]).toMatchObject({ kind: 'story', storyId: 'radio' });
    expect(grid.cells.mit![MAIN]).toEqual({ kind: 'own-app' });
    expect(grid.cells.bates![MAIN]).toEqual({ kind: 'none' });
  });

  it('only has cells where the school asks for the essay; short answers are short', () => {
    expect(grid.cells.penn!.why).toEqual({ kind: 'none' });
    expect(grid.cells.duke!.short).toEqual({ kind: 'short' });
    expect(grid.cells.penn!.community).toMatchObject({ kind: 'story', storyId: 'teach' });
  });

  it('shows an empty cell when the group has no story yet', () => {
    const g = buildGrid(demo({ groupStory: {} }));
    expect(g.cells.duke!.why).toMatchObject({ kind: 'story', storyId: null });
    expect(gridStatus(buildGrid(demo({ groupStory: {}, mainEssay: null })))).toBe(
      'Drag a story onto an essay',
    );
  });

  it('counts a prompt in 2 groups for both groups', () => {
    const input = demo();
    input.placements = input.placements.map((p) =>
      p.promptId === 'bates-why' ? { ...p, secondGroupId: 'community' } : p,
    );
    expect(buildGrid(input).cells.bates!.community).toMatchObject({ kind: 'story' });
  });
});

describe('same story twice', () => {
  it('none in the demo', () => {
    const grid = buildGrid(demo());
    expect(grid.repeats).toEqual([]);
    expect(gridStatus(grid)).toBeNull();
  });

  it('marks Penn when the shop ledger is on Community and Intellectual interest', () => {
    const grid = buildGrid(
      demo({ groupStory: { why: 'water', community: 'shop', intellectual: 'shop' } }),
    );
    expect(grid.repeats).toEqual([
      { schoolId: 'penn', storyId: 'shop', columnIds: ['community', 'intellectual'] },
    ]);
    expect(grid.cells.penn!.community).toMatchObject({ repeat: true });
    expect(grid.cells.duke!.community).toMatchObject({ repeat: false });
    expect(gridStatus(grid)).toBe('1 school hears a story twice');
  });

  it('counts the main essay', () => {
    const grid = buildGrid(demo({ groupStory: { why: 'radio' } }));
    expect(grid.repeats.map((r) => r.schoolId)).toEqual(['duke']);
    expect(grid.repeats[0]!.columnIds).toEqual([MAIN, 'why']);
    // Bates is taken out of the main essay and MIT uses its own application.
    expect(grid.repeatSchoolIds.has('bates')).toBe(false);
    expect(grid.repeatSchoolIds.has('mit')).toBe(false);
  });

  it('ignores short answers', () => {
    const grid = buildGrid(demo({ groupStory: { why: 'x', short: 'x', community: 'y' } }));
    expect(grid.repeats).toEqual([]);
  });

  it('giving Penn its own story clears it, and the header says 1 school differs', () => {
    const shop = { why: 'water', community: 'shop', intellectual: 'shop' };
    const before = buildGrid(demo({ groupStory: shop }));
    const after = buildGrid(
      demo({
        groupStory: shop,
        overrides: [{ groupId: 'community', schoolId: 'penn', storyId: 'teach' }],
      }),
    );
    expect(after.repeats).toEqual([]);
    expect(after.cells.penn!.community).toMatchObject({ storyId: 'teach', override: true });
    expect(after.columns.find((c) => c.id === 'community')!.differs).toBe(1);
    expect(fixedMessage(before, after, (id) => (id === 'penn' ? 'Penn' : id))).toBe(
      'Fixed. Penn now hears two different stories.',
    );
  });

  it('changing the column clears it too', () => {
    const before = buildGrid(demo({ groupStory: { community: 'shop', intellectual: 'shop' } }));
    const after = buildGrid(demo({ groupStory: { community: 'shop', intellectual: 'notebook' } }));
    expect(after.repeats).toEqual([]);
    expect(fixedMessage(before, after, () => 'Penn')).toMatch(/^Fixed\./);
    expect(fixedMessage(after, after, () => 'Penn')).toBeNull();
  });

  it('an override equal to the group story is not "own story"', () => {
    const grid = buildGrid(
      demo({ overrides: [{ groupId: 'community', schoolId: 'penn', storyId: 'teach' }] }),
    );
    expect(grid.cells.penn!.community).toMatchObject({ override: false });
    expect(grid.columns.find((c) => c.id === 'community')!.differs).toBe(0);
  });
});

describe('columnsForSchool and schoolReadingMost', () => {
  const grid = buildGrid(demo());
  it('lists the essays a school reads, main essay included', () => {
    expect(columnsForSchool(grid, 'penn').map((c) => c.id)).toEqual([
      MAIN,
      'community',
      'intellectual',
    ]);
    expect(columnsForSchool(grid, 'mit').map((c) => c.id)).toEqual([
      'why',
      'intellectual',
      'short',
    ]);
  });
  it('picks the school with the most essays that need a story', () => {
    expect(schoolReadingMost(grid, ['duke', 'penn', 'mit', 'bates'])).toBe('duke');
    expect(schoolReadingMost(grid, [])).toBeNull();
  });
});
