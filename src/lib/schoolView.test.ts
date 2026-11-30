// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { buildGrid, type GridInput } from './repeats';
import { buildSchoolView, tagsInOrder } from './schoolView';
import type { EssayGroup, Story } from './types';

const story = (id: string, title: string, tags: string[]): Story => ({
  id,
  title,
  kind: 'idea',
  body: '',
  idea: '',
  tags,
  pictureKey: 'shop',
  pictureUrl: null,
});

/** Figma "Stories by school (Penn's view)". */
const stories = [
  story('radio', 'Learning English from the radio', ['Curiosity', 'Resilience']),
  story('water', 'Building a water sensor', ['Curiosity', 'Leadership']),
  story('shop', 'Shop ledger', ['Family', 'Curiosity']),
  story('teach', 'Teaching my brothers', ['Leadership', 'Family']),
  story('pagume', 'Pagume', ['Culture']),
];

const group = (id: string, position: number, needsStory = true): EssayGroup => ({
  id,
  name: id,
  colorKey: 'why',
  needsStory,
  position,
});

function input(): GridInput {
  const asks: Record<string, string[]> = {
    penn: ['community', 'intellectual'],
    duke: ['why', 'community', 'short'],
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
    mainEssay: { storyId: 'radio' },
    groupStory: { why: 'water', community: 'shop', intellectual: 'shop' },
    overrides: [{ groupId: 'community', schoolId: 'penn', storyId: 'teach' }],
  };
}

describe('buildSchoolView (Penn)', () => {
  const view = buildSchoolView(buildGrid(input()), 'penn', stories);
  const row = (tag: string) => view.rows.find((r) => r.tag === tag)!;

  it('Penn reads 3 essays, main essay included', () => {
    expect(view.essayCount).toBe(3);
    expect([...view.heard].sort()).toEqual(['radio', 'shop', 'teach']);
  });

  it('shows leadership, family, curiosity and resilience', () => {
    expect(row('Leadership')).toMatchObject({
      shown: true,
      dots: [true, false, false],
      label: 'Teaching my brothers',
    });
    expect(row('Family')).toMatchObject({ dots: [true, true, false], label: 'Two stories' });
    expect(row('Curiosity')).toMatchObject({
      dots: [true, true, false],
      label: 'Shop ledger, main essay',
    });
    expect(row('Resilience')).toMatchObject({ shown: true, label: 'Main essay' });
  });

  it('culture is Not shown, with a hint naming an unused story', () => {
    expect(row('Culture')).toEqual({
      tag: 'Culture',
      dots: [false, false, false],
      shown: false,
      label: 'Not shown',
      hint: 'Pagume could show culture here',
    });
    expect(view.rows.at(-1)!.tag).toBe('Culture');
  });
});

describe('buildSchoolView (other schools)', () => {
  it('MIT has no main essay; short answers do not count', () => {
    const grid = buildGrid(input());
    const mit = buildSchoolView(grid, 'mit', stories);
    expect(mit.essayCount).toBe(2);
    expect(mit.columnIds.has('main')).toBe(false);
    const duke = buildSchoolView(grid, 'duke', stories);
    expect(duke.essayCount).toBe(3);
    expect(duke.columnIds.has('short')).toBe(true);
  });

  it('no hint when every story with the tag is already heard', () => {
    const view = buildSchoolView(buildGrid(input()), 'penn', [
      story('radio', 'Radio', ['Curiosity']),
      story('x', 'X', ['Culture']),
    ]);
    expect(view.rows.find((r) => r.tag === 'Culture')!.hint).toBe('X could show culture here');
    const empty = buildSchoolView(
      buildGrid({ ...input(), mainEssay: null, groupStory: {}, overrides: [] }),
      'penn',
      stories,
    );
    expect(empty.rows.every((r) => !r.shown)).toBe(true);
  });

  it('orders the starting tags first, then custom tags', () => {
    expect(tagsInOrder([{ tags: ['Humor', 'Culture'] }, { tags: ['Leadership'] }])).toEqual([
      'Leadership',
      'Culture',
      'Humor',
    ]);
  });
});

describe('buildSchoolView with prompts still open (section 11)', () => {
  it('leaves out an ungrouped prompt', () => {
    const i = input();
    i.placements = i.placements.map((p) =>
      p.promptId === 'penn-intellectual' ? { ...p, groupId: null } : p,
    );
    const view = buildSchoolView(buildGrid(i), 'penn', stories);
    expect(view.essayCount).toBe(2);
    expect(view.columnIds.has('intellectual')).toBe(false);
    expect([...view.heard].sort()).toEqual(['radio', 'teach']);
  });

  it('counts a prompt in 2 groups under its first group only', () => {
    const i = input();
    i.placements = i.placements.map((p) =>
      p.promptId === 'penn-intellectual' ? { ...p, secondGroupId: 'why' } : p,
    );
    const view = buildSchoolView(buildGrid(i), 'penn', stories);
    expect(view.essayCount).toBe(3);
    expect(view.columnIds.has('intellectual')).toBe(true);
    expect(view.columnIds.has('why')).toBe(false);
  });
});
