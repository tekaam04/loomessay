// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { needsOwnDate, offeredRounds, roundDeadline, withRegular } from './rounds';

const penn = {
  deadlineAt: '2027-01-06T04:59:00.000Z',
  deadlines: { ed1: '2026-11-02T04:59:00.000Z', rd: '2027-01-06T04:59:00.000Z' },
};
const rolling = { deadlineAt: null, deadlines: {} };

describe('rounds', () => {
  it('offers only the rounds a school has dates for, plus Regular', () => {
    expect(offeredRounds(penn.deadlines)).toEqual(['ed1', 'rd']);
    expect(offeredRounds({})).toEqual(['rd']);
    // A round chosen earlier stays in the menu even if its date went away.
    expect(offeredRounds({}, 'ea')).toEqual(['ea', 'rd']);
  });

  it('uses the chosen round, Regular by default', () => {
    expect(roundDeadline(penn, undefined)).toBe(penn.deadlineAt);
    expect(roundDeadline(penn, { round: 'ed1' })).toBe('2026-11-02T04:59:00.000Z');
  });

  it("uses the student's own date only when the round has none", () => {
    const own = '2027-03-02T04:59:00.000Z';
    expect(roundDeadline(rolling, { round: 'rd', customDeadlineAt: own })).toBe(own);
    expect(roundDeadline(rolling, { round: 'rd' })).toBeNull();
    expect(roundDeadline(penn, { round: 'ed1', customDeadlineAt: own })).toBe(penn.deadlines.ed1);
    expect(needsOwnDate(rolling.deadlines)).toBe(true);
    expect(needsOwnDate(penn.deadlines, 'ed1')).toBe(false);
    expect(needsOwnDate(withRegular({ deadlineAt: penn.deadlineAt }))).toBe(false);
  });
});
