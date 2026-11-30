// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  anyTabOver,
  essayRows,
  essaySummary,
  groupEssays,
  groupStatus,
  pasteSummary,
  tabBody,
  tabStatus,
  versionTabs,
  type EssayInput,
} from './essayVersions';

const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');

const school = (id: string, shortName: string, deadlineAt: string) => ({
  id,
  shortName,
  name: shortName,
  deadlineAt,
});

// The Figma "Community" group: 250 Duke, Brown; 200 Emory; 150 Penn, Rice.
const base: EssayInput = {
  schools: [
    school('duke', 'Duke', '2026-11-16T04:59:00Z'),
    school('rice', 'Rice', '2026-11-16T04:59:00Z'),
    school('emory', 'Emory', '2026-11-16T04:59:00Z'),
    school('brown', 'Brown', '2026-12-02T04:59:00Z'),
    school('penn', 'Penn', '2027-01-06T04:59:00Z'),
  ],
  prompts: [
    { id: 'p-penn', schoolId: 'penn', text: 'Penn community?', wordLimit: 150 },
    { id: 'p-duke', schoolId: 'duke', text: 'Duke community?', wordLimit: 250 },
    { id: 'p-rice', schoolId: 'rice', text: 'Rice community?', wordLimit: 150 },
    { id: 'p-emory', schoolId: 'emory', text: 'Emory community?', wordLimit: 200 },
    { id: 'p-brown', schoolId: 'brown', text: 'Brown community?', wordLimit: 250 },
    { id: 'p-other', schoolId: 'penn', text: 'Why Penn?', wordLimit: 300 },
  ],
  placements: [
    { promptId: 'p-penn', groupId: 'g', secondGroupId: null },
    { promptId: 'p-duke', groupId: 'g', secondGroupId: null },
    { promptId: 'p-rice', groupId: 'g', secondGroupId: null },
    { promptId: 'p-emory', groupId: 'g', secondGroupId: 'other' },
    { promptId: 'p-brown', groupId: 'g', secondGroupId: null },
    { promptId: 'p-other', groupId: 'why', secondGroupId: null },
  ],
  overrides: [],
  drafts: [
    { groupId: 'g', versionKey: 'base', body: words(170), complete: false, googleDocUrl: null },
  ],
};

describe('versionTabs', () => {
  it('makes a base tab and one tab per school, in deadline order, even with shared limits', () => {
    const tabs = versionTabs(base, 'g');
    expect(tabs.map((t) => t.label)).toEqual([
      'Base draft',
      'Duke 250',
      'Emory 200',
      'Rice 150',
      'Brown 250',
      'Penn 150',
    ]);
    expect(tabs.slice(1).map((t) => t.key)).toEqual([
      'school:duke',
      'school:emory',
      'school:rice',
      'school:brown',
      'school:penn',
    ]);
    // Each school tab carries that school's own prompt.
    expect(tabs.find((t) => t.key === 'school:rice')!.prompts).toEqual([
      { text: 'Rice community?', wordLimit: 150 },
    ]);
  });

  it('keeps an own-story tab for a school with its own story', () => {
    const input = { ...base, overrides: [{ groupId: 'g', schoolId: 'penn', storyId: 's2' }] };
    const penn = versionTabs(input, 'g').at(-1)!;
    expect(penn).toMatchObject({ key: 'school:penn', kind: 'own', label: 'Penn (own story)' });
    expect(penn.limit).toBe(150);
    // An own-story draft never copies the base.
    expect(tabBody(input, 'g', penn)).toMatchObject({ body: '', copiedFromBase: false });
  });

  it('has only a base tab for an empty group', () => {
    expect(versionTabs(base, 'nothing').map((t) => t.key)).toEqual(['base']);
  });
});

const draft = (versionKey: string, body: string) => ({
  groupId: 'g',
  versionKey,
  body,
  complete: false,
  googleDocUrl: null,
});

describe('chips from a 170-word base', () => {
  const tabs = versionTabs(base, 'g');
  const label = (key: string) =>
    tabStatus(
      base,
      'g',
      tabs.find((t) => t.key === key)!,
    );

  it('shows Fits at 200, Room for 80 at 250 and Cut 20 at 150, per school', () => {
    expect(label('school:emory')).toEqual({ kind: 'fits' });
    expect(label('school:duke')).toEqual({ kind: 'room', n: 80 });
    expect(label('school:brown')).toEqual({ kind: 'room', n: 80 });
    expect(label('school:rice')).toEqual({ kind: 'cut', n: 20 });
    expect(label('school:penn')).toEqual({ kind: 'cut', n: 20 });
    expect(label('base')).toBeNull();
  });

  it('copies the base into a school tab until it has its own draft, then keeps them apart', () => {
    const rice = tabs.find((t) => t.key === 'school:rice')!;
    const penn = tabs.find((t) => t.key === 'school:penn')!;
    expect(tabBody(base, 'g', rice)).toMatchObject({ copiedFromBase: true, saved: false });
    const trimmed = { ...base, drafts: [...base.drafts, draft('school:rice', words(148))] };
    expect(tabBody(trimmed, 'g', rice)).toMatchObject({ copiedFromBase: false, saved: true });
    expect(tabStatus(trimmed, 'g', rice)).toEqual({ kind: 'fits' });
    // Penn shares the 150 limit but has its own version: still the base copy.
    expect(tabStatus(trimmed, 'g', penn)).toEqual({ kind: 'cut', n: 20 });
  });

  it('blocks Mark complete while any tab is over', () => {
    expect(anyTabOver(base, 'g', tabs)).toBe(true);
    const oneFixed = { ...base, drafts: [...base.drafts, draft('school:rice', words(140))] };
    expect(anyTabOver(oneFixed, 'g', tabs)).toBe(true);
    const bothFixed = {
      ...base,
      drafts: [...oneFixed.drafts, draft('school:penn', words(145))],
    };
    expect(anyTabOver(bothFixed, 'g', tabs)).toBe(false);
  });
});

describe('status', () => {
  it('is Not started, Drafting, then Complete', () => {
    const empty = { ...base, drafts: [] };
    const tabs = versionTabs(empty, 'g');
    expect(groupStatus(empty, 'g', tabs)).toBe('not-started');
    expect(groupStatus(base, 'g', tabs)).toBe('drafting');
    const done = {
      ...base,
      drafts: tabs.map((t) => ({ ...draft(t.key, words(140)), complete: true })),
    };
    expect(groupStatus(done, 'g', tabs)).toBe('complete');
  });
});

describe('essay pop-up rows', () => {
  it('lists every school with its own version, by deadline', () => {
    const rows = essayRows(base, { id: 'g' });
    expect(rows.map((r) => [r.school.shortName, r.versionKey, r.versionLabel])).toEqual([
      ['Duke', 'school:duke', 'Duke version'],
      ['Emory', 'school:emory', 'Emory version'],
      ['Rice', 'school:rice', 'Rice version'],
      ['Brown', 'school:brown', 'Brown version'],
      ['Penn', 'school:penn', 'Penn version'],
    ]);
    expect(rows[2]).toMatchObject({ status: 'drafting', limitStatus: { kind: 'cut', n: 20 } });
  });

  it('labels an overridden school "Own story"', () => {
    const input = { ...base, overrides: [{ groupId: 'g', schoolId: 'penn', storyId: 's2' }] };
    const penn = essayRows(input, { id: 'g' }).at(-1)!;
    expect(penn).toMatchObject({ versionLabel: 'Own story', status: 'not-started' });
  });
});

describe('summaries', () => {
  it('describes the group', () => {
    const fmt = (iso: string | null) =>
      iso?.startsWith('2026-11-16') ? 'Nov 15' : (iso ?? '').slice(0, 10);
    expect(essaySummary(groupEssays(base, 'g'), fmt)).toBe(
      '5 prompts covering 5 schools, 3 due Nov 15',
    );
    expect(essaySummary([], fmt)).toBe('0 prompts covering 0 schools');
  });

  it('describes a paste against each school version, in tab order', () => {
    expect(
      pasteSummary(170, [
        { label: 'Penn 150', limit: 150 },
        { label: 'Rice 200', limit: 200 },
        { label: 'Duke 250', limit: 250 },
      ]),
    ).toBe('170 words. Penn 150 needs 20 cut, Rice 200 fits, Duke 250 has room for 80.');
    expect(pasteSummary(1, [])).toBe('1 word.');
  });
});

describe('version URLs', () => {
  it('round-trips every kind of version', async () => {
    const { essayPath, versionKeyFromSlug, versionSlug } = await import('./essayVersions');
    for (const key of ['base', 'school:abc-123']) {
      expect(versionKeyFromSlug(versionSlug(key) ?? undefined)).toBe(key);
    }
    // Old word-limit links still parse, so the editor can redirect them.
    expect(versionKeyFromSlug('150')).toBe('limit:150');
    expect(essayPath('g', 'school:penn')).toBe('/essays/g/school-penn');
    expect(essayPath('g')).toBe('/essays/g');
    expect(essayPath(null, 'main')).toBe('/essays/main');
    expect(versionKeyFromSlug('limit:200')).toBe('limit:200');
  });
});
