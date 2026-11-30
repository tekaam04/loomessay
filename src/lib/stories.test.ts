// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  customTag,
  nextPicture,
  pictureProblem,
  storyCardLine,
  storyUses,
  usedStoryIds,
} from './stories';
import type { Story } from './types';

const story = (patch: Partial<Story> = {}): Story => ({
  id: 's1',
  title: 'Running my uncle’s shop ledger',
  kind: 'essay',
  body: '',
  idea: '',
  tags: ['Family', 'Curiosity'],
  pictureKey: 'shop',
  pictureUrl: null,
  ...patch,
});

describe('pictureProblem', () => {
  it('accepts jpg and png up to 5 MB', () => {
    expect(pictureProblem({ type: 'image/png', size: 1000 })).toBeNull();
    expect(pictureProblem({ type: 'image/jpeg', size: 5 * 1024 * 1024 })).toBeNull();
  });
  it('rejects other types and big files', () => {
    expect(pictureProblem({ type: 'image/gif', size: 10 })).toMatch(/JPG or PNG/);
    expect(pictureProblem({ type: 'image/png', size: 5 * 1024 * 1024 + 1 })).toMatch(/5 MB/);
  });
});

describe('customTag', () => {
  it('trims and capitalizes', () => {
    expect(customTag('  humor  ', [])).toBe('Humor');
    expect(customTag('faith   and  doubt', [])).toBe('Faith and doubt');
  });
  it('rejects empty, too long and duplicate tags', () => {
    expect(customTag('   ', [])).toBeNull();
    expect(customTag('x'.repeat(25), [])).toBeNull();
    expect(customTag('leadership', ['Leadership'])).toBeNull();
  });
});

describe('storyCardLine', () => {
  it('names the main essay story first', () => {
    expect(storyCardLine(story(), { isMain: true, used: true })).toBe(
      'Main essay: Family, Curiosity',
    );
  });
  it('shows kind and tags when used, or Not used yet', () => {
    expect(storyCardLine(story(), { isMain: false, used: true })).toBe(
      'Full essay: Family, Curiosity',
    );
    expect(storyCardLine(story({ kind: 'idea' }), { isMain: false, used: true })).toBe(
      'Idea: Family, Curiosity',
    );
    expect(storyCardLine(story(), { isMain: false, used: false })).toBe('Not used yet');
  });
});

describe('usedStoryIds and storyUses', () => {
  const overrides = [{ groupId: 'g1', schoolId: 'penn', storyId: 's2' }];
  const groupStory = { g1: 's1', g2: 's1', g3: null };
  it('collects every story in use', () => {
    expect([...usedStoryIds({ storyId: 'm' }, groupStory, overrides)].sort()).toEqual([
      'm',
      's1',
      's2',
    ]);
  });
  it('finds where one story is used', () => {
    expect(storyUses('s1', { storyId: 's1' }, groupStory, overrides)).toEqual({
      main: true,
      groups: ['g1', 'g2'],
      overrides: [],
    });
    expect(storyUses('s2', null, groupStory, overrides).overrides).toEqual(overrides);
  });
});

describe('nextPicture', () => {
  const pic = (pictureKey: Story['pictureKey'], pictureTint: Story['pictureTint'] = null) => ({
    pictureKey,
    pictureUrl: null,
    pictureTint,
  });

  it('starts with the first picture, then the next one not used yet', () => {
    expect(nextPicture([])).toEqual({ pictureKey: 'water', pictureTint: null });
    expect(nextPicture([pic('water'), pic('teach')])).toEqual({
      pictureKey: 'shop',
      pictureTint: null,
    });
  });

  it('ignores uploaded pictures', () => {
    expect(
      nextPicture([{ pictureKey: 'water', pictureUrl: 'u/a.png', pictureTint: null }]),
    ).toEqual({ pictureKey: 'water', pictureTint: null });
  });

  it('once all five are used, reuses one in new colors, never twice the same look', () => {
    const all = (['water', 'shop', 'teach', 'pagume', 'radio'] as const).map((k) => pic(k));
    const sixth = nextPicture(all);
    expect(sixth).toEqual({ pictureKey: 'water', pictureTint: 'shop' });
    const seventh = nextPicture([...all, pic(sixth.pictureKey, sixth.pictureTint)]);
    expect(seventh).toEqual({ pictureKey: 'shop', pictureTint: 'teach' });
  });
});
