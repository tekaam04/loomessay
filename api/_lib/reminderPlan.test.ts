// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  daysBetween,
  dueSchools,
  localDate,
  unfinishedEssays,
  type PlanData,
} from './reminderPlan';

// 11:59 pm Eastern on Nov 15 = 04:59 UTC Nov 16 = 7:59 am Nov 16 in Mekelle.
const NOV15 = '2026-11-16T04:59:00Z';
const school = (id: string, deadlineAt: string) => ({
  id,
  name: id,
  application: 'common_app' as const,
  inMainEssay: true,
  deadlineAt,
});

describe('dates', () => {
  it('reads the calendar day in the student time zone', () => {
    expect(localDate(new Date(NOV15), 'Africa/Addis_Ababa')).toBe('2026-11-16');
    expect(localDate(new Date(NOV15), 'America/New_York')).toBe('2026-11-15');
    expect(daysBetween('2026-11-09', '2026-11-16')).toBe(7);
    expect(daysBetween('2026-11-01', '2026-11-08')).toBe(7); // across the DST change
  });
});

describe('dueSchools', () => {
  const schools = [school('Penn', NOV15), school('Brown', '2026-12-02T04:59:00Z')];
  const base = {
    timeZone: 'Africa/Addis_Ababa',
    daysBefore: 7,
    alreadySent: new Set<string>(),
    sentToday: false,
  };

  it('finds a deadline exactly 7 days away on the student calendar', () => {
    // 11 pm Nov 9 in Mekelle: the Nov 16 deadline is 7 days away there.
    const now = new Date('2026-11-09T20:00:00Z');
    expect(dueSchools(schools, { ...base, now }).map((s) => s.id)).toEqual(['Penn']);
    // Same instant in New York is Nov 9 too, but the deadline is Nov 15 there: 6 days.
    expect(dueSchools(schools, { ...base, now, timeZone: 'America/New_York' })).toEqual([]);
  });

  it('skips schools already reminded and stops after one email a day', () => {
    const now = new Date('2026-11-09T12:00:00Z');
    expect(dueSchools(schools, { ...base, now, alreadySent: new Set(['Penn']) })).toEqual([]);
    expect(dueSchools(schools, { ...base, now, sentToday: true })).toEqual([]);
  });

  it('uses the student own number of days', () => {
    const now = new Date('2026-11-13T12:00:00Z');
    expect(dueSchools(schools, { ...base, now, daysBefore: 3 }).map((s) => s.id)).toEqual(['Penn']);
  });
});

describe('unfinishedEssays', () => {
  const data: PlanData = {
    prompts: [
      { id: 'p1', schoolId: 'Penn', wordLimit: 150 },
      { id: 'p2', schoolId: 'Penn', wordLimit: 200 },
      { id: 'p3', schoolId: 'Penn', wordLimit: 35 },
      { id: 'p4', schoolId: 'Penn', wordLimit: 100 },
    ],
    placements: [
      { promptId: 'p1', groupId: 'community' },
      { promptId: 'p2', groupId: 'intellectual' },
      { promptId: 'p3', groupId: 'short' },
      { promptId: 'p4', groupId: null },
    ],
    groups: [
      { id: 'community', name: 'Community', needsStory: true },
      { id: 'intellectual', name: 'Intellectual interest', needsStory: true },
      { id: 'short', name: 'Short answers', needsStory: false },
    ],
    overrides: [],
    drafts: [
      { groupId: 'community', versionKey: 'school:Penn', complete: true },
      { groupId: 'intellectual', versionKey: 'base', complete: false },
      { groupId: 'short', versionKey: 'prompt:p3', complete: true },
      { groupId: null, versionKey: 'main', complete: false },
    ],
    mainWordLimit: 650,
  };

  it('lists every essay not marked complete, main essay first', () => {
    expect(unfinishedEssays(school('Penn', NOV15), data)).toEqual([
      'Main essay (650 words)',
      'Intellectual interest (200 words)',
      'An essay not grouped yet (100 words)',
    ]);
  });

  it('uses the own-story draft for a school with its own story, never the base', () => {
    const withOverride = {
      ...data,
      overrides: [{ groupId: 'community', schoolId: 'Penn' }],
      drafts: [
        ...data.drafts.filter((d) => d.versionKey !== 'school:Penn'),
        { groupId: 'community', versionKey: 'base', complete: true },
      ],
    };
    expect(unfinishedEssays(school('Penn', NOV15), withOverride)).toContain(
      'Community (150 words)',
    );
  });

  it('follows the base for a school version not opened yet', () => {
    const notOpened = {
      ...data,
      drafts: [
        ...data.drafts.filter((d) => d.versionKey !== 'school:Penn'),
        { groupId: 'community', versionKey: 'base', complete: true },
      ],
    };
    expect(unfinishedEssays(school('Penn', NOV15), notOpened)).not.toContain(
      'Community (150 words)',
    );
  });

  it('leaves the main essay out for an own-application school', () => {
    const mit = { ...school('MIT', NOV15), application: 'own' as const };
    expect(unfinishedEssays(mit, data)).toEqual([]);
  });
});
