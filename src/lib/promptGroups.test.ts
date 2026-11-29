// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  applyMove,
  boxesUnderCard,
  defaultGroups,
  menuPosition,
  moveToast,
  newGroupName,
  nextGroupColor,
  placementStatus,
  presortChanges,
  statusText,
  type PlacementLike,
} from './promptGroups';

const pl = (
  promptId: string,
  groupId: string | null = null,
  secondGroupId: string | null = null,
) => ({
  promptId,
  groupId,
  secondGroupId,
});

describe('applyMove', () => {
  it('moves into a box, between boxes and back to the tray', () => {
    expect(applyMove(pl('a'), { kind: 'group', groupId: 'g1' })).toEqual(pl('a', 'g1'));
    expect(applyMove(pl('a', 'g1'), { kind: 'group', groupId: 'g2' })).toEqual(pl('a', 'g2'));
    expect(applyMove(pl('a', 'g1'), { kind: 'tray' })).toEqual(pl('a'));
  });

  it('sets two groups, and moving fully into one clears the second', () => {
    const two = applyMove(pl('a'), { kind: 'two', groupIds: ['g1', 'g2'] });
    expect(two).toEqual(pl('a', 'g1', 'g2'));
    expect(applyMove(two, { kind: 'group', groupId: 'g2' })).toEqual(pl('a', 'g2'));
    expect(applyMove(pl('a'), { kind: 'two', groupIds: ['g1', 'g1'] })).toEqual(pl('a', 'g1'));
  });
});

describe('placementStatus and statusText', () => {
  it('counts prompts not grouped first', () => {
    const s = placementStatus([pl('a'), pl('b'), pl('c', 'g1')]);
    expect(s).toMatchObject({ ungrouped: 2, ready: false });
    expect(statusText(s)).toBe('2 prompts not grouped');
    expect(statusText(placementStatus([pl('a'), pl('b', 'g1')]))).toBe('1 prompt not grouped');
  });

  it('blocks Continue while a prompt is in 2 groups', () => {
    const s = placementStatus([pl('a', 'g1', 'g2'), pl('b', 'g1')]);
    expect(s.ready).toBe(false);
    expect(statusText(s)).toBe('1 prompt is in 2 groups');
  });

  it('turns on when every prompt is in exactly one group', () => {
    const s = placementStatus([pl('a', 'g1'), pl('b', 'g1'), pl('c', 'g2')]);
    expect(s).toMatchObject({ ready: true, essays: 2 });
    expect(statusText(s)).toBe('3 prompts → 2 essays');
  });

  it('is not ready with no prompts', () => {
    expect(placementStatus([]).ready).toBe(false);
  });
});

describe('moveToast', () => {
  const name = (id: string) => ({ g1: 'Why us?', g2: 'Community' })[id] ?? id;
  it('says where the card went', () => {
    expect(moveToast('Penn', { kind: 'group', groupId: 'g2' }, name)).toBe(
      'Penn prompt moved to Community.',
    );
    expect(moveToast('Penn', { kind: 'group', groupId: 'g1' }, name)).toBe(
      'Penn prompt moved to Why us?',
    );
    expect(moveToast('Penn', { kind: 'tray' }, name)).toBe('Penn prompt taken out of its group.');
    expect(moveToast('Penn', { kind: 'two', groupIds: ['g1', 'g2'] }, name)).toBe(
      'Penn prompt is in Why us? and Community.',
    );
  });
});

describe('groups', () => {
  it('starts with the six colored groups; Short answers needs no story', () => {
    const g = defaultGroups();
    expect(g.map((x) => x.name)).toEqual([
      'Why us?',
      'Community',
      'Intellectual interest',
      'Identity',
      'Challenge',
      'Short answers',
    ]);
    expect(g.filter((x) => !x.needsStory).map((x) => x.colorKey)).toEqual(['short']);
  });

  it('cycles custom group colors', () => {
    const six = defaultGroups();
    expect(nextGroupColor(six)).toBe('why');
    expect(nextGroupColor([...six, { colorKey: 'why' }])).toBe('community');
  });

  it('names new groups without clashing', () => {
    expect(newGroupName([])).toBe('New group');
    expect(newGroupName([{ name: 'New group' }, { name: 'new group 2' }])).toBe('New group 3');
  });
});

describe('boxesUnderCard', () => {
  const boxes = [
    { id: 'left', rect: { left: 0, top: 0, width: 100, height: 100 } },
    { id: 'right', rect: { left: 110, top: 0, width: 100, height: 100 } },
  ];
  it('picks the box the card is in', () => {
    expect(boxesUnderCard({ left: 10, top: 10, width: 40, height: 20 }, boxes)).toEqual(['left']);
  });
  it('picks both when the card sits on the border', () => {
    expect(boxesUnderCard({ left: 70, top: 10, width: 60, height: 20 }, boxes)).toEqual([
      'left',
      'right',
    ]);
  });
  it('picks one when the card only touches the second box', () => {
    expect(boxesUnderCard({ left: 50, top: 10, width: 64, height: 20 }, boxes)).toEqual(['left']);
  });
  it('picks none on empty canvas', () => {
    expect(boxesUnderCard({ left: 300, top: 300, width: 40, height: 20 }, boxes)).toEqual([]);
  });
});

describe('menuPosition', () => {
  const menu = { width: 200, height: 280 };
  const viewport = { width: 1280, height: 800 };
  it('opens right next to the card', () => {
    expect(menuPosition({ left: 400, top: 200, width: 200, height: 60 }, menu, viewport)).toEqual({
      left: 608,
      top: 200,
      side: 'right',
    });
  });
  it('flips to the left near the right edge', () => {
    const p = menuPosition({ left: 1000, top: 200, width: 200, height: 60 }, menu, viewport);
    expect(p).toEqual({ left: 792, top: 200, side: 'left' });
  });
  it('stays inside the window at the bottom', () => {
    expect(menuPosition({ left: 400, top: 700, width: 200, height: 60 }, menu, viewport).top).toBe(
      512,
    );
  });
});

describe('presortChanges', () => {
  const groups = defaultGroups().map((g, i) => ({ ...g, id: `g${i}` }));
  const info: Record<string, { text: string; wordLimit: number; schoolNames: string[] }> = {
    rice: { text: 'Why are you applying to Rice?', wordLimit: 150, schoolNames: ['Rice'] },
    short: { text: 'What inspires you?', wordLimit: 35, schoolNames: ['Yale'] },
    tie: { text: 'How will you explore community at Penn?', wordLimit: 150, schoolNames: ['Penn'] },
    none: { text: 'What would you fight for?', wordLimit: 100, schoolNames: ['Notre Dame'] },
  };
  it('fills ungrouped prompts, leaves grouped and unmatched ones', () => {
    const placements: PlacementLike[] = [
      pl('rice'),
      pl('short'),
      pl('tie'),
      pl('none'),
      pl('kept', 'g3'),
    ];
    const out = presortChanges(placements, groups, (id) => info[id]);
    expect(out).toEqual([pl('rice', 'g0'), pl('short', 'g5'), pl('tie', 'g0', 'g1')]);
  });
  it('uses the first group with the color, even if renamed', () => {
    const renamed = groups.map((g) => (g.colorKey === 'why' ? { ...g, name: 'Why them' } : g));
    expect(presortChanges([pl('rice')], renamed, (id) => info[id])).toEqual([pl('rice', 'g0')]);
  });
});
