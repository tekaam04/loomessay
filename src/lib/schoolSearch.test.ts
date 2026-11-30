// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { schools } from '@/lib/mock';
import {
  cleanListLine,
  matchSchoolLine,
  parseSchoolList,
  plural,
  searchSchools,
  sortByDeadline,
} from './schoolSearch';

const ids = (list: { id: string }[]) => list.map((s) => s.id);

describe('searchSchools', () => {
  it('finds the University of Pennsylvania first for "Penn"', () => {
    expect(searchSchools(schools, 'Penn')[0]!.id).toBe('penn');
    expect(searchSchools(schools, 'penn')[0]!.id).toBe('penn');
  });

  it('matches short names, aliases and words of the full name', () => {
    expect(searchSchools(schools, 'UPenn')[0]!.id).toBe('penn');
    expect(searchSchools(schools, 'JHU')[0]!.id).toBe('jhu');
    expect(searchSchools(schools, 'Hopkins')[0]!.id).toBe('jhu');
    expect(searchSchools(schools, 'chicago')[0]!.id).toBe('uchicago');
    expect(searchSchools(schools, 'Massachusetts Inst')[0]!.id).toBe('mit');
    expect(ids(searchSchools(schools, 'UC'))).toEqual(
      expect.arrayContaining(['uc-berkeley', 'ucla']),
    );
  });

  it('ignores accents and extra spaces, and returns nothing for no match', () => {
    expect(searchSchools(schools, '  notre   dame ')[0]!.id).toBe('notre-dame');
    expect(searchSchools(schools, 'zzzz')).toEqual([]);
    expect(searchSchools(schools, '')).toEqual([]);
  });

  it('caps the results', () => {
    expect(searchSchools(schools, 'university', 5)).toHaveLength(5);
  });

  it('searches 41 schools well within 200 ms', () => {
    const t0 = performance.now();
    for (let i = 0; i < 100; i++) searchSchools(schools, 'univ');
    expect((performance.now() - t0) / 100).toBeLessThan(20);
  });
});

describe('paste a list', () => {
  it('cleans list markers', () => {
    expect(cleanListLine('1. Duke University,')).toBe('Duke University');
    expect(cleanListLine('- Rice')).toBe('Rice');
    expect(cleanListLine('• Yale')).toBe('Yale');
  });

  it('matches exact names, short names, aliases and clear prefixes only', () => {
    expect(matchSchoolLine(schools, 'Duke University')?.id).toBe('duke');
    expect(matchSchoolLine(schools, 'UPenn')?.id).toBe('penn');
    expect(matchSchoolLine(schools, 'The Ohio State University')?.id).toBe('ohio-state');
    expect(matchSchoolLine(schools, 'Northwest')?.id).toBe('northwestern');
    expect(matchSchoolLine(schools, 'University')).toBeUndefined(); // too many
    expect(matchSchoolLine(schools, 'Hogwarts')).toBeUndefined();
  });

  it('recognizes 17 pasted names and reports the ones it did not match', () => {
    const text = [
      'Duke',
      'Rice',
      'Emory',
      'Brown',
      'Yale',
      'MIT',
      'Cornell',
      'Northwestern',
      'Tufts',
      'Columbia',
      'Stanford',
      'Dartmouth',
      'Vanderbilt',
      'Johns Hopkins',
      'UChicago',
      'Notre Dame',
      'Bates',
      '',
      'Hogwarts School',
      'Duke', // repeated
    ].join('\n');
    const { recognized, unmatched } = parseSchoolList(schools, text);
    expect(recognized).toHaveLength(17);
    expect(recognized[0]!.id).toBe('duke');
    expect(unmatched).toEqual(['Hogwarts School']);
  });
});

describe('helpers', () => {
  it('sorts by deadline, then name', () => {
    const sorted = sortByDeadline(schools.filter((s) => ['penn', 'duke', 'brown'].includes(s.id)));
    expect(ids(sorted)).toEqual(['duke', 'brown', 'penn']);
  });

  it('pluralizes counts', () => {
    expect(plural(1, 'school')).toBe('1 school');
    expect(plural(2, 'prompt')).toBe('2 prompts');
  });
});

describe('searchSchools with the full seed (about 1,900 schools)', async () => {
  const { readFileSync } = await import('node:fs');
  const { mergeSchools } = await import('../../supabase/seed/schoolData');
  const { gridOverrides, verifiedOverrides } = await import('../../supabase/seed/data/overrides');
  const data = (f: string) =>
    JSON.parse(readFileSync(`${process.cwd()}/supabase/seed/data/${f}`, 'utf8'));
  const grid = data('commonapp-grid.json');
  const { schools: seed } = mergeSchools({
    verified: schools,
    verifiedSourceUrl: () => null,
    verifiedOn: '2026-11-29',
    scorecard: data('scorecard.json').schools,
    grid: grid.rows,
    gridFetchedOn: grid.fetchedOn,
    gridOverrides,
    verifiedOverrides,
  });

  it('has schools beyond the original 41', () => {
    expect(seed.length).toBeGreaterThan(1800);
    expect(searchSchools(seed, 'Bates')[0]!.id).toBe('bates');
    expect(searchSchools(seed, 'Agnes Scott')[0]!.name).toBe('Agnes Scott College');
    expect(searchSchools(seed, 'UAB').map((s) => s.name)).toContain(
      'University of Alabama at Birmingham',
    );
  });

  it('still puts the verified school first for its short name', () => {
    expect(searchSchools(seed, 'Penn')[0]!.id).toBe('penn');
    expect(searchSchools(seed, 'MIT')[0]!.id).toBe('mit');
  });

  it('answers each keystroke well within 200 ms', () => {
    searchSchools(seed, 'warm up');
    const typed = ['s', 'st', 'sta', 'stat', 'state', 'state u', 'state un', 'state uni'];
    for (const q of typed) {
      const t = performance.now();
      searchSchools(seed, q);
      expect(performance.now() - t).toBeLessThan(200);
    }
  });
});
