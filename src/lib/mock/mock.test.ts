// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  MAIN_GROUP_ID,
  commonAppSchools,
  defaultSchoolViewId,
  demoDrafts,
  demoGroups,
  demoMainEssay,
  demoOverrides,
  demoPlacements,
  demoStories,
  effectiveStoryId,
  essaysForSchool,
  mainEssaySchools,
  mainEssayStatus,
  notReadingMainEssay,
  schoolById,
  schoolPrompts,
  schools,
  storyById,
  studentPrompts,
  studentSchools,
} from '.';
import { versionTabs } from '@/lib/essayVersions';
import { commonAppPrompts } from '@/lib/commonApp';
import { VERIFIED_ON } from './promptSeed';

describe('demo mock data', () => {
  it('has 18 schools and 70 prompts', () => {
    expect(studentSchools()).toHaveLength(18);
    expect(studentPrompts()).toHaveLength(70);
  });

  it('a school whose prompts we could not verify gets no seed prompts', () => {
    const needs = schools.filter((s) => s.needsStudentPrompts).map((s) => s.id);
    expect(needs.sort()).toEqual(['bu', 'emory', 'lehigh', 'tulane', 'usc', 'uva']);
    for (const id of needs) {
      expect(
        schoolPrompts.filter((p) => p.schoolId === id),
        id,
      ).toEqual([]);
      // Still a real school: name, deadline and application type are kept.
      expect(schoolById(id)).toMatchObject({ deadlineAt: expect.any(String) });
    }
    expect(schools.filter((s) => s.addedBy)).toEqual([]); // the seed has no student-added schools
  });

  it('every seed prompt names its official source and when it was checked', () => {
    for (const p of schoolPrompts) {
      expect(p.sourceUrl, p.id).toMatch(/^https:\/\//);
      expect([VERIFIED_ON, null], p.id).toContain(p.verifiedOn);
    }
    expect(schoolPrompts.every((p) => p.verifiedOn === VERIFIED_ON)).toBe(true);
  });

  it('seeds at least 40 schools with unique ids', () => {
    expect(schools.length).toBeGreaterThanOrEqual(40);
    expect(new Set(schools.map((s) => s.id)).size).toBe(schools.length);
  });

  it('has 5 stories: the radio main essay, one other full essay and three ideas', () => {
    expect(demoStories).toHaveLength(5);
    expect(demoStories.filter((s) => s.kind === 'essay')).toHaveLength(2);
    expect(demoStories.filter((s) => s.kind === 'idea')).toHaveLength(3);
    const radio = storyById(demoMainEssay.storyId)!;
    expect(radio).toMatchObject({
      title: 'Learning English from the radio',
      kind: 'essay',
      pictureKey: 'radio',
      tags: ['Curiosity', 'Resilience'],
    });
  });

  it('every story has at least one tag (the stories check)', () => {
    for (const s of demoStories) expect(s.tags.length, s.title).toBeGreaterThan(0);
  });

  it('every prompt belongs to a known school, is a seed prompt and has a unique id', () => {
    for (const p of schoolPrompts) {
      expect(schoolById(p.schoolId), p.id).toBeDefined();
      expect(p.addedBy).toBeNull();
    }
    expect(new Set(schoolPrompts.map((p) => p.id)).size).toBe(schoolPrompts.length);
  });

  it('stores deadlines as 11:59 pm Eastern in UTC', () => {
    expect(schoolById('penn')!.deadlineAt).toBe('2027-01-06T04:59:00.000Z');
  });

  it('lists schools by deadline', () => {
    const dates = studentSchools().map((s) => s.deadlineAt);
    expect([...dates].sort()).toEqual(dates);
  });
});

describe('main essay', () => {
  it('uses Common App prompt 5 with 650 words', () => {
    expect(demoMainEssay.commonAppPrompt).toBe(5);
    expect(demoMainEssay.wordLimit).toBe(650);
    expect(commonAppPrompts).toHaveLength(7);
  });

  it('MIT has its own application and Bates is taken out', () => {
    expect(schoolById('mit')!.application).toBe('own');
    expect(mainEssayStatus('mit')).toBe('own');
    expect(mainEssayStatus('bates')).toBe('taken-out');
    expect(mainEssayStatus('penn')).toBe('reads');
    // An own-application school never gets the main essay, whatever in_main_essay says.
    expect(mainEssayStatus('mit', () => true)).toBe('own');
  });

  it('counts 16 of 17 Common App schools', () => {
    expect(commonAppSchools()).toHaveLength(17);
    expect(mainEssaySchools()).toHaveLength(16);
    expect(notReadingMainEssay().map((x) => `${x.school.shortName} (${x.reason})`)).toEqual([
      'MIT (own application)',
      'Bates (taken out)',
    ]);
  });

  it('is the first essay for main essay schools only', () => {
    expect(essaysForSchool('penn')[0]!.id).toBe(MAIN_GROUP_ID);
    expect(essaysForSchool('mit').map((g) => g.id)).not.toContain(MAIN_GROUP_ID);
    expect(essaysForSchool('bates')).toHaveLength(0);
    expect(effectiveStoryId('penn', MAIN_GROUP_ID)).toBe('s-radio');
  });

  it('has a main essay draft with no group', () => {
    const main = demoDrafts.filter((d) => d.groupId === null);
    expect(main).toHaveLength(1);
    expect(main[0]!.versionKey).toBe('main');
  });
});

describe('demo grid', () => {
  it('starts with the six groups and one school using its own story', () => {
    expect(demoGroups.map((g) => g.name)).toEqual([
      'Why us?',
      'Community',
      'Intellectual interest',
      'Identity',
      'Challenge',
      'Short answers',
    ]);
    expect(demoOverrides).toHaveLength(1);
    expect(effectiveStoryId('penn', 'g-community')).toBe('s-chalkboard');
    expect(effectiveStoryId('brown', 'g-community')).toBe('s-water');
  });

  it('no school hears the same story twice, counting the main essay', () => {
    for (const s of studentSchools()) {
      const used = essaysForSchool(s.id)
        .filter((g) => g.needsStory)
        .map((g) => effectiveStoryId(s.id, g.id))
        .filter(Boolean);
      expect(new Set(used).size, s.shortName).toBe(used.length);
    }
  });

  it('opens School view on the school that reads the most essays', () => {
    // Columbia has 7 essays (main essay + 6 groups, one of them Short answers); no other school has more than 5.
    expect(defaultSchoolViewId()).toBe('columbia');
  });

  it('builds version tabs: base, one per school, and own-story drafts', () => {
    const keys = versionTabs(
      {
        schools: studentSchools(),
        prompts: studentPrompts(),
        placements: demoPlacements,
        overrides: demoOverrides,
        drafts: [],
      },
      'g-community',
    ).map((t) => t.key);
    expect(keys[0]).toBe('base');
    expect(keys).toContain('school:mit');
    expect(keys).toContain('school:penn');
    expect(keys.some((k) => k.startsWith('limit:'))).toBe(false);
  });
});
