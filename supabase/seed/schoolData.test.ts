// Written with Claude Code
import { describe, expect, it } from 'vitest';
import type { School } from '../../src/lib/types';
import {
  gridDate,
  makeMatcher,
  mergeSchools,
  norm,
  parseGridPage,
  shortNameFor,
  splitAliases,
  splitGridName,
  type GridRow,
  type ScorecardSchool,
} from './schoolData';

describe('reading the grid', () => {
  it('reads dates as printed', () => {
    expect(gridDate('11/1/2026')).toBe('2026-11-01');
    expect(gridDate('01/05/2027')).toBe('2027-01-05');
    expect(gridDate('Rolling')).toBeNull();
  });

  it('joins wrapped names and puts each date in its round', () => {
    // Positions copied from page 1 and 2 of the 2026–27 grid.
    const items = [
      { x: 27, y: 485, str: 'Abilene Christian' },
      { x: 85, y: 482, str: 'Coed' },
      { x: 172, y: 482, str: '11/1/2026' },
      { x: 259, y: 482, str: '02/01/2027' },
      { x: 298, y: 482, str: '$50' },
      { x: 35, y: 479, str: 'University' },
      { x: 20, y: 460, str: 'Adams State University' },
      { x: 85, y: 460, str: 'Coed' },
      { x: 264, y: 460, str: 'Rolling' },
      { x: 24, y: 482 - 80, str: 'American University' },
      { x: 85, y: 402, str: 'Coed' },
      { x: 112, y: 402, str: '11/01/2026' },
      { x: 143, y: 402, str: '1/15/2027' },
      { x: 172, y: 402, str: '11/1/2026' },
      { x: 260, y: 402, str: '1/15/2027' },
      { x: 25, y: 380, str: 'Harvard University' },
      { x: 85, y: 380, str: 'Coed' },
      { x: 231, y: 380, str: '11/1/2026' },
      { x: 259, y: 380, str: '01/01/2027' },
      { x: 28, y: 526, str: 'Common App' }, // header: ignored
    ];
    expect(parseGridPage(items, 1)).toEqual([
      {
        name: 'Abilene Christian University',
        page: 1,
        dates: { ea: '2026-11-01', rd: '2027-02-01' },
        rolling: false,
        other: [],
      },
      { name: 'Adams State University', page: 1, dates: {}, rolling: true, other: [] },
      {
        name: 'American University',
        page: 1,
        dates: { ed1: '2026-11-01', ed2: '2027-01-15', ea: '2026-11-01', rd: '2027-01-15' },
        rolling: false,
        other: [],
      },
      {
        name: 'Harvard University',
        page: 1,
        dates: { rea: '2026-11-01', rd: '2027-01-01' },
        rolling: false,
        other: [],
      },
    ]);
  });
});

describe('names', () => {
  it('normalizes punctuation, "&", "+", "St." and "The"', () => {
    expect(norm('The Ohio State University')).toBe('ohio state university');
    expect(norm('Texas A&M University')).toBe(norm('Texas A and M University'));
    expect(norm('Laguna College of Art + Design')).toBe(norm('Laguna College of Art and Design'));
    expect(norm('St. Olaf College')).toBe(norm('Saint Olaf College'));
  });

  it('splits Scorecard aliases', () => {
    expect(splitAliases('UAB, UA Birmingham | uab')).toEqual(['UAB', 'UA Birmingham']);
    expect(splitAliases(null)).toEqual([]);
  });

  it('keeps short names readable', () => {
    expect(shortNameFor('Bates College', [])).toBe('Bates College');
    expect(shortNameFor('Saint Louis University-Main Campus', [])).toBe('Saint Louis University');
    expect(shortNameFor('University of North Carolina at Greensboro', ['UNCG'])).toBe('UNCG');
  });

  it('reads state hints and renamed schools in grid names', () => {
    expect(splitGridName('Anderson University (IN)')).toEqual({
      name: 'Anderson University',
      state: 'IN',
      abbr: null,
    });
    expect(splitGridName('American University of Beirut (AUB)').abbr).toBe('AUB');
    expect(
      splitGridName('Woodbury University – now University of Redlands, Los Angeles').name,
    ).toBe('Woodbury University');
  });
});

const sc = (
  unitId: number,
  name: string,
  state: string,
  alias: string | null = null,
): ScorecardSchool => ({
  unitId,
  name,
  alias,
  city: 'City',
  state,
});

describe('matching', () => {
  const schools = [
    sc(1, 'Anderson University', 'IN'),
    sc(2, 'Anderson University', 'SC'),
    sc(3, 'Saint Louis University-Main Campus', 'MO'),
    sc(4, 'University of Michigan-Ann Arbor', 'MI'),
    sc(5, 'University of Michigan-Dearborn', 'MI'),
  ].map((s) => ({ ...s, aliases: splitAliases(s.alias) }));
  const m = makeMatcher(schools);

  it('uses the state hint to pick between same-named schools', () => {
    expect(m.match('Anderson University', 'SC').school?.unitId).toBe(2);
    expect(m.match('Anderson University')).toMatchObject({ school: null, reason: 'ambiguous' });
  });

  it('drops "-Main Campus" but never guesses between campuses', () => {
    expect(m.match('Saint Louis University').school?.unitId).toBe(3);
    expect(m.match('University of Michigan')).toMatchObject({ school: null, reason: 'ambiguous' });
  });
});

describe('merging', () => {
  const verified: School = {
    id: 'penn',
    name: 'University of Pennsylvania',
    shortName: 'Penn',
    aliases: ['UPenn'],
    city: 'Philadelphia',
    state: 'PA',
    application: 'common_app',
    deadlineAt: '2027-01-06T04:59:00.000Z',
  };
  const own: School = {
    ...verified,
    id: 'gu',
    name: 'Georgetown University',
    shortName: 'Georgetown',
    aliases: [],
    state: 'DC',
    application: 'own',
  };
  const row = (name: string, dates: GridRow['dates']): GridRow => ({
    name,
    page: 1,
    dates,
    rolling: false,
    other: [],
  });
  const { schools, report } = mergeSchools({
    verified: [verified, own],
    verifiedSourceUrl: () => 'https://example.edu',
    verifiedOn: '2026-11-29',
    scorecard: [
      sc(215062, 'University of Pennsylvania', 'PA', 'U-Penn, UPenn'),
      sc(131496, 'Georgetown University', 'DC'),
      sc(7, 'Bates College', 'ME'),
      sc(8, 'Plain State University', 'OK'),
    ],
    grid: [
      row('University of Pennsylvania', { ed1: '2026-11-01', rd: '2027-01-10' }),
      row('Georgetown University', { ea: '2026-11-01', rd: '2027-01-01' }),
      row('Bates College', { ed1: '2026-11-15', rd: '2027-01-10' }),
      row('Aberystwyth University', {}),
    ],
    gridFetchedOn: '2026-11-30',
    gridOverrides: {},
    verifiedOverrides: {},
  });
  const byId = (id: string) => schools.find((s) => s.id === id)!;

  it('keeps verified fields and the verified Regular date, adds Scorecard aliases and grid rounds', () => {
    const penn = byId('penn');
    expect(penn).toMatchObject({
      name: 'University of Pennsylvania',
      shortName: 'Penn',
      scorecardId: 215062,
    });
    expect(penn.aliases).toEqual(['UPenn', 'U-Penn']);
    expect(penn.deadlineAt).toBe(verified.deadlineAt);
    expect(penn.deadlines).toEqual([
      {
        round: 'ed1',
        deadlineAt: '2026-11-02T04:59:00.000Z',
        sourceUrl: expect.stringContaining('commonapp'),
        verifiedOn: '2026-11-30',
      },
      {
        round: 'rd',
        deadlineAt: verified.deadlineAt,
        sourceUrl: 'https://example.edu',
        verifiedOn: '2026-11-29',
      },
    ]);
    expect(report.rdDifferences).toContainEqual({
      id: 'penn',
      ours: verified.deadlineAt,
      grid: '2027-01-11T04:59:00.000Z',
    });
  });

  it('marks grid schools Common App, even a verified one that used its own', () => {
    expect(byId('gu').application).toBe('common_app');
    expect(report.nowCommonApp).toEqual(['gu']);
  });

  it("adds new schools needing the student's prompts; Common App only when the grid lists them", () => {
    expect(byId('sc-7')).toMatchObject({
      application: 'common_app',
      needsStudentPrompts: true,
      deadlineAt: '2027-01-11T04:59:00.000Z',
    });
    expect(byId('sc-8')).toMatchObject({
      application: 'own',
      needsStudentPrompts: true,
      deadlineAt: null,
      deadlines: [],
    });
    expect(report.added).toBe(2);
    expect(report.matchedGrid).toBe(3);
    expect(report.unmatchedGrid.map((u) => u.name)).toEqual(['Aberystwyth University']);
  });
});
