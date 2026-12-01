// Written with Claude Code
// School search over the whole seed (Issues log #9). Lives next to the seed,
// not in src/, because supabase/ isn't deployed (.vercelignore) and the app's
// typecheck must not reach into it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { schools } from '../../src/lib/mock/schools';
import { searchSchools } from '../../src/lib/schoolSearch';
import { gridOverrides, verifiedOverrides } from './data/overrides';
import { mergeSchools } from './schoolData';

describe('searchSchools with the full seed (about 1,900 schools)', () => {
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
