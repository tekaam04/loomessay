// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { daysLeftLabel, nextDeadline, numberWord, pickWriteNext, progressOf } from './home';

const s = (shortName: string, deadlineAt: string) => ({ id: shortName, shortName, deadlineAt });
// 11:59 pm Eastern deadlines.
const NOV15 = '2026-11-16T04:59:00Z';
const DEC1 = '2026-12-02T04:59:00Z';
const JAN1 = '2027-01-02T04:59:00Z';
const JAN5 = '2027-01-06T04:59:00Z';

const schools = [
  s('Penn', JAN1),
  s('Duke', NOV15),
  s('Rice', NOV15),
  s('Emory', NOV15),
  s('Brown', DEC1),
  s('Yale', JAN1),
  s('MIT', JAN1),
  s('Cornell', JAN1),
  ...Array.from({ length: 10 }, (_, i) => s(`S${i}`, JAN5)),
];

describe('nextDeadline', () => {
  it('names the schools due first and the next days, in the student time zone', () => {
    const next = nextDeadline(schools, 'Africa/Addis_Ababa', new Date('2026-11-10T09:00:00Z'))!;
    expect(next.day).toBe('Nov 16');
    expect(next.schools.map((x) => x.shortName)).toEqual(['Duke', 'Rice', 'Emory']);
    expect(next.then).toBe('Dec 2 Brown; Jan 2 Penn, Yale, MIT, Cornell; Jan 6 ten more');
  });

  it('uses the Eastern date for a student on Eastern time', () => {
    const next = nextDeadline(schools, 'America/New_York', new Date('2026-11-10T09:00:00Z'))!;
    expect(next.day).toBe('Nov 15');
  });

  it('skips deadlines that have passed and handles none', () => {
    const next = nextDeadline(schools, 'America/New_York', new Date('2026-11-20T00:00:00Z'))!;
    expect(next.schools.map((x) => x.shortName)).toEqual(['Brown']);
    expect(nextDeadline([], 'America/New_York')).toBeNull();
  });
});

describe('labels', () => {
  it('words', () => {
    expect(numberWord(10)).toBe('ten');
    expect(numberWord(24)).toBe('24');
    expect(daysLeftLabel(5)).toBe('5 days left');
    expect(daysLeftLabel(1)).toBe('1 day left');
    expect(daysLeftLabel(0)).toBe('Due today');
  });
});

describe('progress and write next', () => {
  it('counts drafted and complete essays', () => {
    expect(progressOf(['complete', 'drafting', 'not-started'])).toMatchObject({
      total: 3,
      drafted: 2,
      complete: 1,
    });
  });

  it('picks the incomplete essay due soonest, covering the most schools', () => {
    const e = (
      name: string,
      status: 'complete' | 'drafting' | 'not-started',
      firstDeadline: string | null,
      dueFirst: number,
      position: number,
    ) => ({ name, status, firstDeadline, dueFirst, position });
    const pick = pickWriteNext([
      e('Why us?', 'complete', NOV15, 3, 0),
      e('Community', 'not-started', NOV15, 3, 1),
      e('Identity', 'drafting', NOV15, 2, 2),
      e('Challenge', 'not-started', JAN1, 5, 3),
      e('Empty', 'not-started', null, 0, 4),
    ]);
    expect(pick?.name).toBe('Community');
    expect(pickWriteNext([])).toBeNull();
  });
});
