// Written with Claude Code
// Home, Essays and Schools derived values (BUILD_GUIDE sections 9 and 15):
// the essay to write first, the next deadline in the student's time zone, and
// each school's progress. Never stored.
import { formatDeadlineDate } from './timezone';
import type { EssayStatus } from './essayVersions';
import type { School } from './types';

const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
];
/** "ten" for 10, "24" for 24. */
export const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

type DeadlineSchool = Pick<School, 'id' | 'shortName' | 'deadlineAt'>;

/** Schools grouped by their local deadline day, soonest first (schools with no date are left out). */
export function byDeadlineDay<T extends DeadlineSchool>(schools: T[], timeZone: string) {
  const days: { day: string; deadlineAt: string; schools: T[] }[] = [];
  const dated = schools.filter((s): s is T & { deadlineAt: string } => !!s.deadlineAt);
  for (const s of dated.sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt))) {
    const day = formatDeadlineDate(s.deadlineAt, timeZone);
    const last = days.at(-1);
    if (last && last.day === day) last.schools.push(s);
    else days.push({ day, deadlineAt: s.deadlineAt, schools: [s] });
  }
  return days;
}

export interface NextDeadline<T> {
  /** Local day, "Nov 15". */
  day: string;
  deadlineAt: string;
  schools: T[];
  /** "Dec 1 Brown; Jan 1 Penn, Yale, MIT, Cornell; Jan 5 ten more". */
  then: string | null;
}

/** The soonest deadline still ahead, the schools due that day and the next few days. */
export function nextDeadline<T extends DeadlineSchool>(
  schools: T[],
  timeZone: string,
  now: Date = new Date(),
): NextDeadline<T> | null {
  const ahead = schools.filter((s) => !!s.deadlineAt && Date.parse(s.deadlineAt) > now.getTime());
  const [first, ...rest] = byDeadlineDay(ahead, timeZone);
  if (!first) return null;
  const later = rest.slice(0, 3).map((d) => {
    const names = d.schools.map((s) => s.shortName);
    return `${d.day} ${names.length > 4 ? `${numberWord(names.length)} more` : names.join(', ')}`;
  });
  return { ...first, then: later.length ? later.join('; ') : null };
}

/** "5 days left", "1 day left", "Due today". */
export const daysLeftLabel = (days: number) =>
  days <= 0 ? 'Due today' : `${days} ${days === 1 ? 'day' : 'days'} left`;

export interface SchoolProgress {
  total: number;
  /** Drafting or complete. */
  drafted: number;
  complete: number;
  statuses: EssayStatus[];
}

export function progressOf(statuses: EssayStatus[]): SchoolProgress {
  return {
    total: statuses.length,
    drafted: statuses.filter((s) => s !== 'not-started').length,
    complete: statuses.filter((s) => s === 'complete').length,
    statuses,
  };
}

/**
 * The essay to write first: not complete, soonest deadline, then the one
 * covering the most schools due that day, then the group order.
 */
export function pickWriteNext<
  T extends {
    status: EssayStatus;
    firstDeadline: string | null;
    dueFirst: number;
    position: number;
  },
>(essays: T[]): T | null {
  return (
    essays
      .filter((e) => e.status !== 'complete' && e.firstDeadline)
      .sort(
        (a, b) =>
          a.firstDeadline!.localeCompare(b.firstDeadline!) ||
          b.dueFirst - a.dueFirst ||
          a.position - b.position,
      )[0] ?? null
  );
}
