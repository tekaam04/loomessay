// Written with Claude Code
// Deadline display in the student's time zone (BUILD_GUIDE section 15).
// Full "your time in {city} (11:59 pm Eastern)" wording comes in Step 7.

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
