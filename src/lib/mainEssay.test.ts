// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { demoStudentSchools, studentSchools } from '@/lib/mock';
import {
  commonAppSchools,
  mainEssayCountLabel,
  mainEssaySchools,
  mainEssayStatus,
  notReadingMainEssay,
} from './mainEssay';

const schools = studentSchools();
const list = demoStudentSchools;
const byId = (id: string) => schools.find((s) => s.id === id)!;

describe('main essay schools', () => {
  it('a Common App school reads it unless taken out', () => {
    expect(mainEssayStatus(byId('penn'), list)).toBe('reads');
    expect(mainEssayStatus(byId('bates'), list)).toBe('taken-out');
  });

  it('an own-application school never reads it, whatever in_main_essay says', () => {
    expect(mainEssayStatus(byId('mit'), list)).toBe('own');
    expect(mainEssayStatus(byId('mit'), [{ schoolId: 'mit', inMainEssay: true }])).toBe('own');
  });

  it('a school missing from the list counts as in', () => {
    expect(mainEssayStatus(byId('duke'), [])).toBe('reads');
  });

  it('counts 16 of 17 for the demo student', () => {
    expect(commonAppSchools(schools)).toHaveLength(17);
    expect(mainEssaySchools(schools, list)).toHaveLength(16);
    expect(mainEssayCountLabel(16, 17)).toBe('16 of 17 schools');
    expect(mainEssayCountLabel(1, 1)).toBe('1 of 1 school');
  });

  it('gives each school that is not reading a reason, in list order', () => {
    expect(
      notReadingMainEssay(schools, list).map((x) => `${x.school.shortName} (${x.reason})`),
    ).toEqual(['MIT (own application)', 'Bates (taken out)']);
  });

  it('putting Bates back makes it 17 of 17', () => {
    const back = list.map((s) => (s.schoolId === 'bates' ? { ...s, inMainEssay: true } : s));
    expect(mainEssaySchools(schools, back)).toHaveLength(17);
    expect(notReadingMainEssay(schools, back).map((x) => x.reason)).toEqual(['own application']);
  });
});
