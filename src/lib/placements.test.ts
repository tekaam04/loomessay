// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { placementChanges } from './placements';

const prompts = [
  { id: 'penn-1', schoolId: 'penn' },
  { id: 'penn-2', schoolId: 'penn' },
  { id: 'rice-1', schoolId: 'rice' },
  { id: 'duke-1', schoolId: 'duke' },
];

describe('placementChanges', () => {
  it('adds every prompt of the student’s schools the first time', () => {
    expect(placementChanges(['penn', 'rice'], prompts, [])).toEqual({
      add: ['penn-1', 'penn-2', 'rice-1'],
      remove: [],
    });
  });

  it('keeps placements already there (and their groups)', () => {
    expect(placementChanges(['penn'], prompts, [{ id: 'penn-1', schoolId: 'penn' }])).toEqual({
      add: ['penn-2'],
      remove: [],
    });
  });

  it('removes placements of schools taken off the list', () => {
    expect(
      placementChanges(['penn'], prompts, [
        { id: 'penn-1', schoolId: 'penn' },
        { id: 'duke-1', schoolId: 'duke' },
      ]),
    ).toEqual({ add: ['penn-2'], remove: ['duke-1'] });
  });
});
