// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { hasOpenItems, openItems, openItemsLines, openItemsStatus } from './openItems';
import { buildGrid, type GridInput } from './repeats';
import type { EssayGroup } from './types';

const group = (id: string, position: number, needsStory = true): EssayGroup => ({
  id,
  name: id,
  colorKey: 'why',
  needsStory,
  position,
});

/** Duke and Penn read the main essay; MIT uses its own application. */
function input(patch: Partial<GridInput> = {}): GridInput {
  const asks: Record<string, string[]> = {
    duke: ['why', 'community', 'short'],
    penn: ['community', 'intellectual'],
    mit: ['why', 'intellectual'],
  };
  const prompts = Object.entries(asks).flatMap(([schoolId, gs]) =>
    gs.map((g) => ({ id: `${schoolId}-${g}`, schoolId, groupId: g })),
  );
  return {
    schools: [
      { id: 'duke', shortName: 'Duke', application: 'common_app' },
      { id: 'penn', shortName: 'Penn', application: 'common_app' },
      { id: 'mit', shortName: 'MIT', application: 'own' },
    ],
    list: [],
    groups: [
      group('why', 0),
      group('community', 1),
      group('intellectual', 2),
      group('short', 3, false),
    ],
    prompts,
    placements: prompts.map((p) => ({ promptId: p.id, groupId: p.groupId, secondGroupId: null })),
    mainEssay: null,
    groupStory: {},
    overrides: [],
    ...patch,
  };
}

const items = (patch: Partial<GridInput> = {}) => openItems(buildGrid(input(patch)));
const name = (id: string) => ({ duke: 'Duke', penn: 'Penn', mit: 'MIT' })[id] ?? id;

describe('openItems', () => {
  it('nothing placed: every essay needs a story and Finish setup stays off', () => {
    const o = items();
    expect(o).toEqual({
      essaysNeedingStory: 4,
      schoolsWithRepeat: 0,
      hasAnyStory: false,
      firstRepeatSchoolId: null,
    });
    expect(openItemsStatus(o)).toBe('4 essays need a story');
  });

  it('the main essay story alone is enough to finish', () => {
    const o = items({ mainEssay: { storyId: 'radio' } });
    expect(o.hasAnyStory).toBe(true);
    expect(o.essaysNeedingStory).toBe(3);
  });

  it('counts an essay once, and still counts it while one school has an empty cell', () => {
    const o = items({
      mainEssay: { storyId: 'radio' },
      groupStory: { why: 'water' },
      overrides: [{ groupId: 'community', schoolId: 'penn', storyId: 'teach' }],
    });
    // Community: Penn has its own story but Duke's cell is still empty.
    expect(o.essaysNeedingStory).toBe(2);
  });

  it('counts schools that hear a story twice', () => {
    const o = items({
      mainEssay: { storyId: 'radio' },
      groupStory: { why: 'water', community: 'shop', intellectual: 'shop' },
    });
    expect(o).toMatchObject({
      essaysNeedingStory: 0,
      schoolsWithRepeat: 1,
      firstRepeatSchoolId: 'penn',
    });
    expect(openItemsStatus(o)).toBe('1 school hears a story twice');
    expect(openItemsLines(o, name)).toEqual(['Penn hears one story twice.']);
  });

  it('reports both, in one status and two dialog lines', () => {
    const o = items({ groupStory: { why: 'radio', community: 'shop', intellectual: 'shop' } });
    expect(o.essaysNeedingStory).toBe(1);
    expect(openItemsStatus(o)).toBe('1 essay needs a story, 1 school hears a story twice');
    expect(openItemsLines(o, name)).toEqual([
      '1 essay still needs a story.',
      'Penn hears one story twice.',
    ]);
    expect(hasOpenItems(o)).toBe(true);
  });

  it('names a count when several schools repeat', () => {
    const o = items({
      mainEssay: { storyId: 'radio' },
      groupStory: { why: 'radio', community: 'shop', intellectual: 'shop' },
    });
    expect(o.schoolsWithRepeat).toBe(2);
    expect(openItemsLines(o, name)).toEqual(['2 schools hear a story twice.']);
  });

  it('all done: nothing open', () => {
    const o = items({
      mainEssay: { storyId: 'radio' },
      groupStory: { why: 'water', community: 'shop', intellectual: 'notebook' },
    });
    expect(hasOpenItems(o)).toBe(false);
    expect(openItemsStatus(o)).toBe('All essays have a story');
    expect(openItemsLines(o, name)).toEqual([]);
  });
});
