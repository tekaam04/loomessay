// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  MAIN_COLUMN_ID as MAIN,
  buildGrid,
  columnsForSchool,
  fixedMessage,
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
  });

  it('counts a prompt in 2 groups in its first group only', () => {
    const input = demo();
    input.placements = input.placements.map((p) =>
      p.promptId === 'bates-why' ? { ...p, secondGroupId: 'community' } : p,
    );
    const g = buildGrid(input);
    expect(g.cells.bates!.why).toMatchObject({ kind: 'story' });
    expect(g.cells.bates!.community).toEqual({ kind: 'none' });
  });

  it('leaves an ungrouped prompt out: no cell, and no column for a group left empty', () => {
    const input = demo();
    // Penn's Intellectual prompt and MIT's are both still in Not grouped.
    input.placements = input.placements.map((p) =>
      p.promptId === 'penn-intellectual' || p.promptId === 'mit-intellectual'
        ? { ...p, groupId: null, secondGroupId: null }
        : p,
    );
    const g = buildGrid(input);
    expect(g.columns.map((c) => c.id)).toEqual([MAIN, 'why', 'community', 'short']);
    expect(g.cells.penn!.intellectual).toBeUndefined();
    expect(columnsForSchool(g, 'penn').map((c) => c.id)).toEqual([MAIN, 'community']);
  });

  it('gives a new group no column until a prompt is in it', () => {
    const g = buildGrid(demo({ groups: [...demo().groups, group('new', 4)] }));
    expect(g.columns.map((c) => c.id)).not.toContain('new');
  });
});

describe('same story twice', () => {
  it("ignores a prompt's second group and ungrouped prompts", () => {
    // Penn: Community and Intellectual both get the teach story...
    const both = demo({ groupStory: { why: 'water', community: 'teach', intellectual: 'teach' } });
    expect(buildGrid(both).repeatSchoolIds.has('penn')).toBe(true);
    // ...but with Penn's Intellectual prompt ungrouped, Penn hears it once.
    const ungrouped = {
      ...both,
      placements: both.placements.map((p) =>
        p.promptId === 'penn-intellectual' ? { ...p, groupId: null } : p,
      ),
    };
    expect(buildGrid(ungrouped).repeatSchoolIds.has('penn')).toBe(false);
    // Duke's Why us? prompt also sits in Community as its second group: not a repeat.
    const second = demo({ groupStory: { why: 'teach', community: 'teach', intellectual: 'x' } });
    second.placements = second.placements
      .filter((p) => p.promptId !== 'duke-community')
      .map((p) => (p.promptId === 'duke-why' ? { ...p, secondGroupId: 'community' } : p));
    expect(buildGrid(second).repeatSchoolIds.has('duke')).toBe(false);
  });

  it('none in the demo', () => {
    const grid = buildGrid(demo());
    expect(grid.repeats).toEqual([]);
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
    expect(grid.repeatSchoolIds).toEqual(new Set(['penn']));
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

  it('giving Penn its own story clears it, and the header shows both pictures', () => {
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
    const used = after.columns.find((c) => c.id === 'community')!.usedStoryIds;
    expect(used).toEqual(expect.arrayContaining(['shop', 'teach']));
    expect(used).toHaveLength(2);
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
    expect(grid.columns.find((c) => c.id === 'community')!.usedStoryIds).toEqual(['teach']);
  });

  it('a null override is "No story" for that school only', () => {
    const grid = buildGrid(
      demo({
        groupStory: { community: 'shop' },
        overrides: [{ groupId: 'community', schoolId: 'penn', storyId: null }],
      }),
    );
    expect(grid.cells.penn!.community).toMatchObject({ storyId: null, override: true });
    expect(grid.columns.find((c) => c.id === 'community')!.storyId).toBe('shop');
  });
});

describe('columnsForSchool', () => {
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
});
