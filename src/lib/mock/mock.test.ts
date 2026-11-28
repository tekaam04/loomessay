// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  defaultSchoolViewId,
  demoGroups,
  demoOverrides,
  demoStories,
  effectiveStoryId,
  groupsForSchool,
  schoolById,
  schoolPrompts,
  studentSchools,
} from '.';
import { versionTabs } from '@/lib/essays';

describe('demo mock data', () => {
  it('has 18 schools, 37 prompts and 4 stories (one full essay, three ideas)', () => {
    expect(studentSchools()).toHaveLength(18);
    expect(schoolPrompts).toHaveLength(37);
    expect(demoStories).toHaveLength(4);
    expect(demoStories.filter((s) => s.kind === 'essay')).toHaveLength(1);
  });

  it('every prompt belongs to a known school and has a unique id', () => {
    for (const p of schoolPrompts) expect(schoolById(p.schoolId), p.id).toBeDefined();
    expect(new Set(schoolPrompts.map((p) => p.id)).size).toBe(schoolPrompts.length);
  });

  it('stores deadlines as 11:59 pm Eastern in UTC', () => {
    expect(schoolById('penn')!.deadlineAt).toBe('2027-01-06T04:59:00.000Z');
  });

  it('lists schools by deadline', () => {
    const dates = studentSchools().map((s) => s.deadlineAt);
    expect([...dates].sort()).toEqual(dates);
  });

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

  it('no school hears the same story twice in the demo', () => {
    for (const s of studentSchools()) {
      const used = groupsForSchool(s.id)
        .filter((g) => g.needsStory)
        .map((g) => effectiveStoryId(s.id, g.id))
        .filter(Boolean);
      expect(new Set(used).size, s.shortName).toBe(used.length);
    }
  });

  it('builds version tabs: base, one per limit, and own-story drafts', () => {
    const keys = versionTabs('g-community').map((t) => t.key);
    expect(keys[0]).toBe('base');
    expect(keys).toContain('limit:200');
    expect(keys).toContain('school:penn');
    // Rice and Brown read 3 essays each; Rice's deadline is sooner.
    expect(defaultSchoolViewId()).toBe('rice');
  });
});
