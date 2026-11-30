// Written with Claude Code
// Pure rules for the daily deadline reminder (BUILD_GUIDE section 15a), kept
// apart from Supabase and Resend so they can be unit tested:
// - a school is due when its deadline is exactly remind_days_before days away
//   on the student's own calendar (their time zone);
// - a school already in reminders_sent is never reminded again;
// - one email per student per day: nothing more once one went out today;
// - the email lists each due school's essays that are not marked complete.

/** Calendar date (YYYY-MM-DD) of `date` in an IANA time zone. */
export function localDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Whole days from date string a to date string b (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export interface PlanSchool {
  id: string;
  name: string;
  application: 'common_app' | 'own';
  inMainEssay: boolean;
  deadlineAt: string;
}

export interface PlanData {
  prompts: { id: string; schoolId: string; wordLimit: number }[];
  placements: { promptId: string; groupId: string | null }[];
  groups: { id: string; name: string; needsStory: boolean }[];
  overrides: { groupId: string; schoolId: string }[];
  drafts: { groupId: string | null; versionKey: string; complete: boolean }[];
  mainWordLimit: number | null;
}

/** Schools whose deadline is exactly `daysBefore` days from today, for this student. */
export function dueSchools<T extends Pick<PlanSchool, 'id' | 'deadlineAt'>>(
  schools: T[],
  opts: {
    timeZone: string;
    daysBefore: number;
    now: Date;
    /** Every school id in this student's reminders_sent log. */
    alreadySent: Set<string>;
    /** true when a reminder already went out today (one email per day). */
    sentToday: boolean;
  },
): T[] {
  if (opts.sentToday) return [];
  const today = localDate(opts.now, opts.timeZone);
  return schools.filter(
    (s) =>
      !opts.alreadySent.has(s.id) &&
      daysBetween(today, localDate(new Date(s.deadlineAt), opts.timeZone)) === opts.daysBefore,
  );
}

/**
 * The school's essays not marked complete: "Main essay (650 words)",
 * "Community (150 words)". A prompt uses its school's version of the group
 * (an own-story draft when it has one), or for short answers its own answer;
 * a school version nobody opened yet follows the base draft.
 */
export function unfinishedEssays(school: PlanSchool, data: PlanData): string[] {
  const done = (groupId: string | null, key: string) =>
    data.drafts.find((d) => d.groupId === groupId && d.versionKey === key)?.complete;
  const out: string[] = [];
  if (school.application === 'common_app' && school.inMainEssay && !done(null, 'main'))
    out.push(`Main essay (${data.mainWordLimit ?? 650} words)`);
  for (const p of data.prompts.filter((x) => x.schoolId === school.id)) {
    const groupId = data.placements.find((pl) => pl.promptId === p.id)?.groupId ?? null;
    const group = data.groups.find((g) => g.id === groupId);
    if (!group) {
      out.push(`An essay not grouped yet (${p.wordLimit} words)`);
      continue;
    }
    let complete: boolean | undefined;
    if (!group.needsStory) complete = done(group.id, `prompt:${p.id}`);
    else if (data.overrides.some((o) => o.groupId === group.id && o.schoolId === school.id))
      complete = done(group.id, `school:${school.id}`);
    // Each school has its own version; one not opened yet still follows the base.
    else complete = done(group.id, `school:${school.id}`) ?? done(group.id, 'base');
    if (!complete) out.push(`${group.name} (${p.wordLimit} words)`);
  }
  return out;
}
