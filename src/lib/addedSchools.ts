// Written with Claude Code
// "Can't find your school?" and schools that need the student's own prompts
// (BUILD_GUIDE sections 7 and 10), as pure logic: the dialog's draft, its
// checks, the rows it saves, what an edit changes, and who may see a row.
import type { School } from './types';

// ---------- Deadlines: 11:59 pm Eastern, stored in UTC ----------

const EASTERN = 'America/New_York';

/** Minutes Eastern time is ahead of UTC at this instant (negative: -300 in winter, -240 in summer). */
function easternOffsetMinutes(utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: EASTERN,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((asUtc - Math.floor(utcMs / 60000) * 60000) / 60000);
}

/** "2027-01-05" + "23:59" Eastern → "2027-01-06T04:59:00.000Z" (daylight time handled). */
export function easternToUtc(date: string, time = '23:59'): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const [hh, mm] = time.split(':').map(Number) as [number, number];
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  // Guess with the offset at the wall time, then correct once for a DST change between.
  let utc = wall - easternOffsetMinutes(wall) * 60000;
  utc = wall - easternOffsetMinutes(utc) * 60000;
  return new Date(utc).toISOString();
}

/** The Eastern date and time of a stored deadline, for editing. */
export function utcToEastern(iso: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: EASTERN,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

// ---------- The dialog's draft ----------

export interface PromptDraft {
  /** Set for a prompt already saved (editing). */
  id?: string;
  text: string;
  /** As typed, so the box can be edited freely. */
  wordLimit: string;
}

export interface AddedSchoolDraft {
  name: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, Eastern */
  time: string;
  commonApp: boolean;
  noSupplement: boolean;
  prompts: PromptDraft[];
}

export const emptyPrompt = (): PromptDraft => ({ text: '', wordLimit: '' });

export const newSchoolDraft = (name = ''): AddedSchoolDraft => ({
  name: name.trim(),
  date: '',
  time: '23:59',
  commonApp: true,
  noSupplement: false,
  prompts: [emptyPrompt()],
});

export const WORD_LIMIT_MAX = 2000;

/** A whole number of words from 1 to 2000, or null. */
export function parseWordLimit(input: string): number | null {
  if (!/^\s*\d+\s*$/.test(input)) return null;
  const n = Number(input);
  return n >= 1 && n <= WORD_LIMIT_MAX ? n : null;
}

/** A prompt row counts once it has any text; a blank extra row is ignored. */
const filled = (p: PromptDraft) => p.text.trim() !== '' || p.wordLimit.trim() !== '';

export interface DraftProblems {
  name?: string;
  date?: string;
  /** By prompt index. */
  prompts: Record<number, string>;
  /** Neither a prompt nor "No supplement". */
  noPrompts?: boolean;
}

/** What still stops "Add school" (shown next to the fields, no instruction text). */
export function draftProblems(d: AddedSchoolDraft): DraftProblems {
  const problems: DraftProblems = { prompts: {} };
  if (!d.name.trim()) problems.name = 'Add the school’s name.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) problems.date = 'Add the deadline.';
  if (!d.noSupplement) {
    d.prompts.forEach((p, i) => {
      if (!filled(p)) return;
      if (!p.text.trim()) problems.prompts[i] = 'Add the prompt text.';
      else if (parseWordLimit(p.wordLimit) === null)
        problems.prompts[i] = `Word limit from 1 to ${WORD_LIMIT_MAX}.`;
    });
    if (!d.prompts.some(filled)) problems.noPrompts = true;
  }
  return problems;
}

export const canSaveDraft = (d: AddedSchoolDraft) => {
  const p = draftProblems(d);
  return !p.name && !p.date && !p.noPrompts && Object.keys(p.prompts).length === 0;
};

// ---------- Rows to save ----------

/** The schools row for a student-added school. */
export const schoolRow = (d: AddedSchoolDraft, userId: string) => ({
  name: d.name.trim(),
  short_name: d.name.trim(),
  aliases: [] as string[],
  city: null,
  state: null,
  application: d.commonApp ? 'common_app' : 'own',
  deadline_at: easternToUtc(d.date, d.time || '23:59'),
  added_by: userId,
});

/** The prompts to save for a school, owned by the student (none with "No supplement"). */
export const promptRows = (d: AddedSchoolDraft, schoolId: string, userId: string) =>
  d.noSupplement
    ? []
    : d.prompts.filter(filled).map((p) => ({
        school_id: schoolId,
        text: p.text.trim(),
        word_limit: parseWordLimit(p.wordLimit)!,
        added_by: userId,
      }));

export interface SavedPrompt {
  id: string;
  text: string;
  wordLimit: number;
}

/** What saving an edited draft does to the student's prompts for that school. */
export function promptChanges(saved: SavedPrompt[], d: AddedSchoolDraft) {
  const keep = d.noSupplement ? [] : d.prompts.filter(filled);
  const keptIds = new Set(keep.map((p) => p.id).filter(Boolean));
  return {
    insert: keep
      .filter((p) => !p.id)
      .map((p) => ({ text: p.text.trim(), wordLimit: parseWordLimit(p.wordLimit)! })),
    update: keep
      .filter((p) => {
        if (!p.id) return false;
        const was = saved.find((s) => s.id === p.id);
        return (
          !!was && (was.text !== p.text.trim() || was.wordLimit !== parseWordLimit(p.wordLimit))
        );
      })
      .map((p) => ({ id: p.id!, text: p.text.trim(), wordLimit: parseWordLimit(p.wordLimit)! })),
    remove: saved.filter((s) => !keptIds.has(s.id)).map((s) => s.id),
  };
}

/** A draft to edit a saved school (its own prompts filled in). */
export const draftFromSchool = (
  school: Pick<School, 'name' | 'deadlineAt' | 'application'>,
  prompts: SavedPrompt[],
  noSupplement: boolean,
): AddedSchoolDraft => {
  const { date, time } = school.deadlineAt
    ? utcToEastern(school.deadlineAt)
    : { date: '', time: '23:59' };
  return {
    name: school.name,
    date,
    time,
    commonApp: school.application === 'common_app',
    noSupplement,
    prompts: prompts.length
      ? prompts.map((p) => ({ id: p.id, text: p.text, wordLimit: String(p.wordLimit) }))
      : [emptyPrompt()],
  };
};

// ---------- Who sees what (mirrors row level security) ----------

/** A seed row (added_by null) is visible to everyone; an added one only to its owner. */
export const visibleTo = (row: { addedBy?: string | null }, userId: string | null) =>
  row.addedBy == null || (userId !== null && row.addedBy === userId);

// ---------- The school list row ----------

export type PromptState =
  { kind: 'count'; count: number } | { kind: 'add-prompts' } | { kind: 'no-supplement' };

/**
 * What a school's list row shows: "✓ N prompts", "Add its prompts" for a school
 * Loom has no prompts for (until the student adds some or says there are none),
 * or "No supplement".
 */
export function promptState(
  school: Pick<School, 'needsStudentPrompts'>,
  promptCount: number,
  noSupplement: boolean,
): PromptState {
  if (promptCount > 0) return { kind: 'count', count: promptCount };
  if (noSupplement) return { kind: 'no-supplement' };
  if (school.needsStudentPrompts) return { kind: 'add-prompts' };
  return { kind: 'no-supplement' };
}
