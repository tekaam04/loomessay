// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { daysUntil, formatDeadlineDate, formatDeadlineFull, formatDeadlineTime } from './timezone';

// 11:59 pm Eastern on Nov 15 is 04:59 UTC on Nov 16.
const NOV_15_EASTERN = '2026-11-16T04:59:00.000Z';

describe('deadlines in the student time zone', () => {
  it('shows Mekelle time with Eastern in brackets', () => {
    expect(formatDeadlineFull(NOV_15_EASTERN, 'Africa/Addis_Ababa', 'Mekelle')).toBe(
      '7:59 am Nov 16, your time in Mekelle (11:59 pm Eastern)',
    );
  });

  it('drops the city when there is none', () => {
    expect(formatDeadlineFull(NOV_15_EASTERN, 'Europe/London', null)).toBe(
      '4:59 am Nov 16, your time (11:59 pm Eastern)',
    );
  });

  it('says Eastern time for a student on Eastern time', () => {
    expect(formatDeadlineFull(NOV_15_EASTERN, 'America/New_York', 'Boston')).toBe(
      '11:59 pm Nov 15, Eastern time',
    );
  });

  it('formats short dates and times', () => {
    expect(formatDeadlineDate(NOV_15_EASTERN, 'America/Los_Angeles')).toBe('Nov 15');
    expect(formatDeadlineTime(NOV_15_EASTERN, 'Africa/Addis_Ababa')).toBe('7:59 am Nov 16');
  });

  it('counts calendar days in the student time zone', () => {
    const now = new Date('2026-11-09T20:00:00Z'); // 11 pm Nov 9 in Mekelle
    expect(daysUntil(NOV_15_EASTERN, 'Africa/Addis_Ababa', now)).toBe(7);
    expect(daysUntil(NOV_15_EASTERN, 'America/New_York', now)).toBe(6);
  });
});
