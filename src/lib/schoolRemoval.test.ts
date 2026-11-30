// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { removeConfirmText, schoolDraftCount, splitPlacements } from './schoolRemoval';

describe('schoolDraftCount', () => {
  const drafts = [
    { versionKey: 'school:penn', body: 'Some writing' },
    { versionKey: 'school:penn', body: 'More writing' },
    { versionKey: 'school:penn', body: '   ' }, // empty doesn't count
    { versionKey: 'school:rice', body: 'Rice writing' },
    { versionKey: 'base', body: 'Shared base draft' },
    { versionKey: 'main', body: 'Main essay' },
  ];

  it('counts only this school’s drafts that have writing', () => {
    expect(schoolDraftCount(drafts, 'penn')).toBe(2);
    expect(schoolDraftCount(drafts, 'rice')).toBe(1);
    expect(schoolDraftCount(drafts, 'duke')).toBe(0);
  });
});

describe('removeConfirmText', () => {
  it('asks first only when there are drafts', () => {
    expect(removeConfirmText('Penn', 0)).toBeNull();
    expect(removeConfirmText('Penn', 1)).toBe(
      'Penn has 1 draft. They stay saved and come back if you add Penn again.',
    );
    expect(removeConfirmText('Penn', 3)).toMatch(/^Penn has 3 drafts\./);
  });
});

describe('splitPlacements', () => {
  const prompts = [
    { id: 'penn-1', schoolId: 'penn' },
    { id: 'penn-2', schoolId: 'penn' },
    { id: 'rice-1', schoolId: 'rice' },
  ];
  const placements = [
    { promptId: 'penn-1', groupId: 'g-why' },
    { promptId: 'penn-2', groupId: null },
    { promptId: 'rice-1', groupId: 'g-community' },
  ];

  it('parks the placements of a removed school, keeping their groups', () => {
    expect(splitPlacements(placements, prompts, ['rice'])).toEqual({
      active: [{ promptId: 'rice-1', groupId: 'g-community' }],
      parked: [
        { promptId: 'penn-1', groupId: 'g-why' },
        { promptId: 'penn-2', groupId: null },
      ],
    });
  });

  it('puts them back when the school is on the list again', () => {
    const { active, parked } = splitPlacements(placements, prompts, ['rice', 'penn']);
    expect(active).toHaveLength(3);
    expect(parked).toEqual([]);
  });

  it('parks a placement whose prompt is gone', () => {
    expect(splitPlacements([{ promptId: 'old-9' }], prompts, ['penn']).parked).toHaveLength(1);
  });
});
