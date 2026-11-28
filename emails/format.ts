// Written with Claude Code
// Deadline wording for emails: "Closes 7:59 am on Nov 16, your time in Mekelle".

export function closesText(deadlineAt: string, timeZone: string, place: string | null): string {
  const d = new Date(deadlineAt);
  const time = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' })
    .format(d)
    .replace(' AM', ' am')
    .replace(' PM', ' pm');
  const day = new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric' }).format(
    d,
  );
  return `Closes ${time} on ${day}, your time${place ? ` in ${place}` : ''}`;
}
