// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  anyTabOver,
  essayRowsByVersion,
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
  it('makes a base tab and one tab per word limit, largest first', () => {
    expect(versionTabs(base, 'g').map((t) => t.label)).toEqual([
      'Base draft',
      '250: Duke, Brown',
      '200: Emory',
      '150: Rice, Penn',
    ]);
  });

  it('gives an overridden school its own story tab instead of a limit tab', () => {
    const input = { ...base, overrides: [{ groupId: 'g', schoolId: 'penn', storyId: 's2' }] };
    const tabs = versionTabs(input, 'g');
    expect(tabs.map((t) => t.key)).toEqual([
      'base',
      'limit:250',
      'limit:200',
      'limit:150',
      'school:penn',
    ]);
    expect(tabs.find((t) => t.key === 'limit:150')!.label).toBe('150: Rice');
    expect(tabs.at(-1)!.label).toBe('Penn (own story)');
    expect(tabs.at(-1)!.limit).toBe(150);
  });

  it('has only a base tab for an empty group', () => {
    expect(versionTabs(base, 'nothing').map((t) => t.key)).toEqual(['base']);
  });
});

describe('chips from a 170-word base', () => {
  const tabs = versionTabs(base, 'g');
  const label = (key: string) =>
    tabStatus(
      base,
      'g',
      tabs.find((t) => t.key === key)!,
    );

  it('shows Fits at 200, Room for 80 at 250 and Cut 20 at 150', () => {
    expect(label('limit:200')).toEqual({ kind: 'fits' });
    expect(label('limit:250')).toEqual({ kind: 'room', n: 80 });
    expect(label('limit:150')).toEqual({ kind: 'cut', n: 20 });
    expect(label('base')).toBeNull();
  });

  it('copies the base into limit tabs until they have their own draft', () => {
    const t150 = tabs.find((t) => t.key === 'limit:150')!;
    expect(tabBody(base, 'g', t150)).toMatchObject({ copiedFromBase: true, saved: false });
    const trimmed = {
      ...base,
      drafts: [
        ...base.drafts,
        {
          groupId: 'g',
          versionKey: 'limit:150',
          body: words(148),
          complete: false,
          googleDocUrl: null,
        },
      ],
    };
    expect(tabBody(trimmed, 'g', t150)).toMatchObject({ copiedFromBase: false, saved: true });
    expect(tabStatus(trimmed, 'g', t150)).toEqual({ kind: 'fits' });
  });

  it('blocks Mark complete while any tab is over', () => {
    expect(anyTabOver(base, 'g', tabs)).toBe(true);
    const fixed = {
      ...base,
      drafts: [
        ...base.drafts,
        {
          groupId: 'g',
          versionKey: 'limit:150',
          body: words(140),
          complete: false,
          googleDocUrl: null,
        },
      ],
    };
    expect(anyTabOver(fixed, 'g', tabs)).toBe(false);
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
      drafts: tabs.map((t) => ({
        groupId: 'g',
        versionKey: t.key,
        body: words(140),
        complete: true,
        googleDocUrl: null,
      })),
    };
    expect(groupStatus(done, 'g', tabs)).toBe('complete');
  });
});

describe('essay pop-up rows', () => {
  it('lists every essay in the group under its version, by deadline', () => {
    const groups = essayRowsByVersion(base, { id: 'g' });
    expect(groups.map((g) => [g.tab.key, g.rows.map((r) => r.school.shortName)])).toEqual([
      ['limit:250', ['Duke', 'Brown']],
      ['limit:200', ['Emory']],
      ['limit:150', ['Rice', 'Penn']],
    ]);
    expect(groups.flatMap((g) => g.rows)).toHaveLength(5);
    const rice = groups[2]!.rows[0]!;
    expect(rice).toMatchObject({ versionLabel: '150 version', status: 'drafting' });
    expect(rice.limitStatus).toEqual({ kind: 'cut', n: 20 });
  });

  it('labels an overridden school "Own story"', () => {
    const input = { ...base, overrides: [{ groupId: 'g', schoolId: 'penn', storyId: 's2' }] };
    const last = essayRowsByVersion(input, { id: 'g' }).at(-1)!;
    expect(last.tab.key).toBe('school:penn');
    expect(last.rows[0]!.versionLabel).toBe('Own story');
    expect(last.rows[0]!.status).toBe('not-started');
  });
});

describe('summaries', () => {
  it('describes the group', () => {
    const fmt = (iso: string) => (iso.startsWith('2026-11-16') ? 'Nov 15' : iso.slice(0, 10));
    expect(essaySummary(groupEssays(base, 'g'), fmt)).toBe(
      '5 prompts covering 5 schools, 3 due Nov 15',
    );
    expect(essaySummary([], fmt)).toBe('0 prompts covering 0 schools');
  });

  it('describes a paste against every limit', () => {
    expect(pasteSummary(170, [250, 200, 150])).toBe(
      '170 words. 200 fits, 250 has room for 80, 150 needs 20 cut.',
    );
    expect(pasteSummary(1, [])).toBe('1 word.');
  });
});

describe('version URLs', () => {
  it('round-trips every kind of version', async () => {
    const { essayPath, versionKeyFromSlug, versionSlug } = await import('./essayVersions');
    for (const key of ['base', 'limit:150', 'school:abc-123']) {
      expect(versionKeyFromSlug(versionSlug(key) ?? undefined)).toBe(key);
    }
    expect(essayPath('g', 'limit:150')).toBe('/essays/g/150');
    expect(essayPath('g', 'school:penn')).toBe('/essays/g/school-penn');
    expect(essayPath('g')).toBe('/essays/g');
    expect(essayPath(null, 'main')).toBe('/essays/main');
    expect(versionKeyFromSlug('limit:200')).toBe('limit:200');
  });
});
