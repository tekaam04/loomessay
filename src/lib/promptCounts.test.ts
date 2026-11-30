// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  notGrouped,
  promptCountBySchool,
  promptsFromSchoolsLabel,
  promptsLabel,
  promptsOnList,
} from './promptCounts';

const prompts = [
  { id: 'penn-own', schoolId: 'penn', addedBy: 'me' },
  { id: 'duke-1', schoolId: 'duke', addedBy: null },
  { id: 'penn-1', schoolId: 'penn', addedBy: null },
  { id: 'mit-1', schoolId: 'mit', addedBy: null },
  { id: 'neu-own', schoolId: 'northeastern', addedBy: 'me' },
];

describe('promptsOnList', () => {
  it('lists only the given schools, in their order, seed prompts before added ones', () => {
    const out = promptsOnList(['penn', 'duke', 'northeastern'], prompts, []);
    expect(out.map((x) => x.prompt.id)).toEqual(['penn-1', 'penn-own', 'duke-1', 'neu-own']);
  });

  it('gives a prompt with no placement row "Not grouped", and keeps saved ones', () => {
    const out = promptsOnList(['penn'], prompts, [
      { promptId: 'penn-1', groupId: 'g1', secondGroupId: null },
      { promptId: 'mit-1', groupId: 'g2', secondGroupId: null },
    ]);
    expect(out.map((x) => x.placement)).toEqual([
      { promptId: 'penn-1', groupId: 'g1', secondGroupId: null },
      notGrouped('penn-own'),
    ]);
  });
});

describe('counts', () => {
  it('counts seed and student-added prompts the same way', () => {
    const n = promptCountBySchool(prompts);
    expect(n.get('penn')).toBe(2);
    expect(n.get('northeastern')).toBe(1);
    expect(n.get('emory')).toBeUndefined();
  });

  it('labels', () => {
    expect(promptsFromSchoolsLabel(16, 5)).toBe('16 prompts from 5 schools');
    expect(promptsFromSchoolsLabel(1, 1)).toBe('1 prompt from 1 school');
    expect(promptsLabel(0)).toBe('0 prompts');
    expect(promptsLabel(1)).toBe('1 prompt');
  });
});
