// Written with Claude Code
// Deadline display in the student's time zone (BUILD_GUIDE section 15).
// formatDeadlineFull gives the "your time in {city} (11:59 pm Eastern)" wording.

/** "Jan 5" style date for lists, in the given IANA time zone. */
export function formatDeadlineDate(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone }).format(
    new Date(iso),
  );
}

/** "7:59 am Jan 6" in the given time zone. */
export function formatDeadlineTime(iso: string, timeZone: string): string {
  const d = new Date(iso);
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone })
    .format(d)
    .replace(' AM', ' am')
    .replace(' PM', ' pm');
  return `${time} ${formatDeadlineDate(iso, timeZone)}`;
}

const EASTERN = 'America/New_York';

/** "7:59 am" in the given time zone. */
export function formatClock(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone })
    .format(new Date(iso))
    .replace(' AM', ' am')
    .replace(' PM', ' pm');
}

/**
 * "7:59 am Nov 16, your time in Mekelle (11:59 pm Eastern)". A student on
 * Eastern time sees "11:59 pm Nov 15, Eastern time". Without a city:
 * "7:59 am Nov 16, your time (11:59 pm Eastern)".
 */
export function formatDeadlineFull(iso: string, timeZone: string, city?: string | null): string {
  const local = `${formatClock(iso, timeZone)} ${formatDeadlineDate(iso, timeZone)}`;
  if (sameClock(iso, timeZone, EASTERN)) return `${local}, Eastern time`;
  return `${local}, your time${city ? ` in ${city}` : ''} (${formatClock(iso, EASTERN)} Eastern)`;
}

/** Whole calendar days from `now` to the deadline, both in the student's time zone. */
export function daysUntil(iso: string, timeZone: string, now: Date = new Date()): number {
  const day = (d: Date) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  return Math.round(
    (Date.parse(`${day(new Date(iso))}T00:00:00Z`) - Date.parse(`${day(now)}T00:00:00Z`)) /
      86_400_000,
  );
}

const sameClock = (iso: string, a: string, b: string) =>
  formatDeadlineTime(iso, a) === formatDeadlineTime(iso, b);
