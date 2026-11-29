// Written with Claude Code
// Essays derived from the student's data (BUILD_GUIDE sections 7 and 15).
// Never stored; recomputed from the store.
//
// - The essays in a group are its prompts (one per prompt, sorted by deadline).
// - Version tabs: Base draft, one tab per distinct word limit (schools that use
//   the group story), and one "own story" tab per school with an override.
// - A limit tab with no saved draft shows the base draft ("Copied from base").
// - Status: Complete when the draft is marked complete, Drafting when it has
//   words, otherwise Not started.
import { byDeadline } from './schoolSearch';
import type { EssayDraft, EssayGroup, PromptPlacement, School, SchoolStoryOverride } from './types';
import { wordCount } from './wordCount';
import { wordLimitStatus, type WordLimitStatus } from './wordLimit';

export const MAIN_ESSAY_ROUTE = 'main';
export const BASE_KEY = 'base';
export const MAIN_KEY = 'main';

export type EssayStatus = 'not-started' | 'drafting' | 'complete';

export type EssaySchool = Pick<School, 'id' | 'shortName' | 'name' | 'deadlineAt'>;

export interface EssayInput {
  schools: EssaySchool[];
  prompts: { id: string; schoolId: string; text: string; wordLimit: number }[];
  placements: PromptPlacement[];
  overrides: SchoolStoryOverride[];
  drafts: Pick<EssayDraft, 'groupId' | 'versionKey' | 'body' | 'complete' | 'googleDocUrl'>[];
}

export interface VersionTab {
  /** 'base', 'limit:150' or 'school:<schoolId>' ('main' for the main essay). */
  key: string;
  kind: 'base' | 'limit' | 'school' | 'main';
  /** "Base draft", "150: Penn, Rice", "Penn (own story)". */
  label: string;
  /** null for the base draft (it shows a plain word count). */
  limit: number | null;
  /** Schools that read this version, soonest deadline first. */
  schoolIds: string[];
}

export interface GroupEssay {
  promptId: string;
  school: EssaySchool;
  text: string;
  wordLimit: number;
  versionKey: string;
}

export const limitKey = (limit: number) => `limit:${limit}`;
export const schoolKey = (schoolId: string) => `school:${schoolId}`;

/** The prompts whose first group (group_id) is this one, soonest deadline first. */
export function groupEssays(input: EssayInput, groupId: string): GroupEssay[] {
  const schools = new Map(input.schools.map((s) => [s.id, s]));
  const placed = new Set(
    input.placements.filter((p) => p.groupId === groupId).map((p) => p.promptId),
  );
  const overridden = new Set(
    input.overrides.filter((o) => o.groupId === groupId).map((o) => o.schoolId),
  );
  return input.prompts
    .filter((p) => placed.has(p.id) && schools.has(p.schoolId))
    .map((p) => ({
      promptId: p.id,
      school: schools.get(p.schoolId)!,
      text: p.text,
      wordLimit: p.wordLimit,
      versionKey: overridden.has(p.schoolId) ? schoolKey(p.schoolId) : limitKey(p.wordLimit),
    }))
    .sort((a, b) => byDeadline(a.school, b.school) || b.wordLimit - a.wordLimit);
}

const uniq = <T>(list: T[]) => [...new Set(list)];

/** Base draft, then one tab per word limit (largest first), then own-story tabs. */
export function versionTabs(input: EssayInput, groupId: string): VersionTab[] {
  const essays = groupEssays(input, groupId);
  const limits = uniq(
    essays.filter((e) => e.versionKey.startsWith('limit:')).map((e) => e.wordLimit),
  ).sort((a, b) => b - a);
  const shared = limits.map((limit): VersionTab => {
    const schools = uniq(
      essays.filter((e) => e.versionKey === limitKey(limit)).map((e) => e.school),
    );
    return {
      key: limitKey(limit),
      kind: 'limit',
      label: `${limit}: ${schools.map((s) => s.shortName).join(', ')}`,
      limit,
      schoolIds: schools.map((s) => s.id),
    };
  });
  const own = uniq(
    essays.filter((e) => e.versionKey.startsWith('school:')).map((e) => e.school),
  ).map((school): VersionTab => ({
    key: schoolKey(school.id),
    kind: 'school',
    label: `${school.shortName} (own story)`,
    // A school with two prompts here writes to the stricter limit.
    limit: Math.min(...essays.filter((e) => e.school.id === school.id).map((e) => e.wordLimit)),
    schoolIds: [school.id],
  }));
  return [
    { key: BASE_KEY, kind: 'base', label: 'Base draft', limit: null, schoolIds: [] },
    ...shared,
    ...own,
  ];
}

/** The main essay's one tab. */
export const mainEssayTab = (limit: number, schoolIds: string[]): VersionTab => ({
  key: MAIN_KEY,
  kind: 'main',
  label: `Main essay, ${limit} words`,
  limit,
  schoolIds,
});

const findDraft = (input: Pick<EssayInput, 'drafts'>, groupId: string | null, key: string) =>
  input.drafts.find((d) => d.groupId === groupId && d.versionKey === key);

/** The text a tab shows: its own draft, or for a limit tab with none yet, the base draft. */
export function tabBody(
  input: Pick<EssayInput, 'drafts'>,
  groupId: string | null,
  tab: VersionTab,
) {
  const own = findDraft(input, groupId, tab.key);
  if (own) return { body: own.body, copiedFromBase: false, saved: true };
  if (tab.kind === 'limit') {
    const base = findDraft(input, groupId, BASE_KEY)?.body ?? '';
    return { body: base, copiedFromBase: base.length > 0, saved: false };
  }
  return { body: '', copiedFromBase: false, saved: false };
}

/** Fits / Room for N / Cut N for a tab, or null for the base draft. */
export function tabStatus(
  input: Pick<EssayInput, 'drafts'>,
  groupId: string | null,
  tab: VersionTab,
): WordLimitStatus | null {
  if (tab.limit === null) return null;
  return wordLimitStatus(wordCount(tabBody(input, groupId, tab).body), tab.limit);
}

/** Mark complete stays off while any tab is over its limit. */
export const anyTabOver = (
  input: Pick<EssayInput, 'drafts'>,
  groupId: string | null,
  tabs: VersionTab[],
) => tabs.some((t) => tabStatus(input, groupId, t)?.kind === 'cut');

/** Status of one version: Complete, Drafting (has words) or Not started. */
export function versionStatus(
  input: Pick<EssayInput, 'drafts'>,
  groupId: string | null,
  tab: VersionTab,
): EssayStatus {
  const own = findDraft(input, groupId, tab.key);
  const base = findDraft(input, groupId, BASE_KEY);
  if (own?.complete || (!own && tab.kind === 'limit' && base?.complete)) return 'complete';
  return wordCount(tabBody(input, groupId, tab).body) > 0 ? 'drafting' : 'not-started';
}

/** A whole essay group: Complete when every version is, Drafting once any has words. */
export function groupStatus(
  input: Pick<EssayInput, 'drafts'>,
  groupId: string | null,
  tabs: VersionTab[],
): EssayStatus {
  const statuses = tabs.map((t) => versionStatus(input, groupId, t));
  if (statuses.length && statuses.every((s) => s === 'complete')) return 'complete';
  return statuses.some((s) => s !== 'not-started') ? 'drafting' : 'not-started';
}

/** One row of the essay group pop-up, with its version and chip. */
export interface EssayRow extends GroupEssay {
  versionLabel: string;
  status: EssayStatus;
  limitStatus: WordLimitStatus;
}

/** Rows of the pop-up, grouped by version (soonest deadline first), each group by deadline. */
export function essayRowsByVersion(
  input: EssayInput,
  group: Pick<EssayGroup, 'id'>,
): { tab: VersionTab; rows: EssayRow[] }[] {
  const tabs = versionTabs(input, group.id);
  const essays = groupEssays(input, group.id);
  return (
    tabs
      .filter((t) => t.kind !== 'base')
      .map((tab) => ({
        tab,
        rows: essays
          .filter((e) => e.versionKey === tab.key)
          .map((e) => ({
            ...e,
            versionLabel: tab.kind === 'school' ? 'Own story' : `${tab.limit} version`,
            status: versionStatus(input, group.id, tab),
            limitStatus: wordLimitStatus(
              wordCount(tabBody(input, group.id, tab).body),
              e.wordLimit,
            ),
          })),
      }))
      .filter((v) => v.rows.length > 0)
      // Soonest deadline first; versions due the same day keep tab order.
      .map((v, i) => ({ v, i }))
      .sort((a, b) => byDeadline(a.v.rows[0]!.school, b.v.rows[0]!.school) || a.i - b.i)
      .map(({ v }) => v)
  );
}

/** "5 prompts covering 5 schools, 3 due Nov 15". */
export function essaySummary(essays: GroupEssay[], formatDate: (iso: string) => string): string {
  const schools = uniq(essays.map((e) => e.school.id)).length;
  const head = `${essays.length} ${essays.length === 1 ? 'prompt' : 'prompts'} covering ${schools} ${
    schools === 1 ? 'school' : 'schools'
  }`;
  if (!essays.length) return head;
  const firstDay = formatDate(essays[0]!.school.deadlineAt);
  const dueFirst = uniq(
    essays.filter((e) => formatDate(e.school.deadlineAt) === firstDay).map((e) => e.school.id),
  ).length;
  return `${head}, ${dueFirst} due ${firstDay}`;
}

/** "170 words. 200 fits, 250 has room for 80, 150 needs 20 cut." */
export function pasteSummary(count: number, limits: number[]): string {
  const head = `${count} ${count === 1 ? 'word' : 'words'}.`;
  // Fits first, then room, then cuts (the guide's order).
  const order = { fits: 0, room: 1, cut: 2 };
  const parts = uniq(limits)
    .map((limit) => ({ limit, s: wordLimitStatus(count, limit) }))
    .sort((a, b) => order[a.s.kind] - order[b.s.kind] || b.limit - a.limit)
    .map(({ limit, s }) => {
      if (s.kind === 'fits') return `${limit} fits`;
      if (s.kind === 'room') return `${limit} has room for ${s.n}`;
      return `${limit} needs ${s.n} cut`;
    });
  return parts.length ? `${head} ${parts.join(', ')}.` : head;
}

/** URL piece for a version: none for base, "150" for limit:150, "school-<id>" for an own-story draft. */
export function versionSlug(key: string): string | null {
  if (key === BASE_KEY || key === MAIN_KEY) return null;
  if (key.startsWith('limit:')) return key.slice('limit:'.length);
  if (key.startsWith('school:')) return `school-${key.slice('school:'.length)}`;
  return key;
}

/** Reverse of versionSlug; also accepts the raw keys ("limit:150"). */
export function versionKeyFromSlug(slug: string | undefined): string {
  if (!slug) return BASE_KEY;
  if (/^\d+$/.test(slug)) return limitKey(Number(slug));
  if (slug.startsWith('school-')) return schoolKey(slug.slice('school-'.length));
  return slug;
}

/** /essays/:groupId or /essays/:groupId/:version. */
export function essayPath(groupId: string | null, key: string = BASE_KEY): string {
  const id = groupId ?? MAIN_ESSAY_ROUTE;
  const slug = versionSlug(key);
  return slug ? `/essays/${id}/${slug}` : `/essays/${id}`;
}

/** "Community essay"; a name that is a question ("Why us?") stays as it is. */
export const essayTitle = (name: string) => (/[?!.]$/.test(name) ? name : `${name} essay`);

/** Short answers have no shared draft: each prompt is its own small draft. */
export const shortAnswerKey = (promptId: string) => `prompt:${promptId}`;

/**
 * Status of one prompt (one school's essay): the version of its group it
 * uses, or its own short-answer draft. Ungrouped prompts are Not started.
 */
export function promptStatus(
  input: EssayInput,
  groups: Pick<EssayGroup, 'id' | 'needsStory'>[],
  promptId: string,
): EssayStatus {
  const groupId = input.placements.find((p) => p.promptId === promptId)?.groupId;
  const group = groups.find((g) => g.id === groupId);
  if (!group) return 'not-started';
  if (!group.needsStory) {
    const d = input.drafts.find(
      (x) => x.groupId === group.id && x.versionKey === shortAnswerKey(promptId),
    );
    if (d?.complete) return 'complete';
    return d && wordCount(d.body) > 0 ? 'drafting' : 'not-started';
  }
  const essay = groupEssays(input, group.id).find((e) => e.promptId === promptId);
  const tab = versionTabs(input, group.id).find((t) => t.key === essay?.versionKey);
  return tab ? versionStatus(input, group.id, tab) : 'not-started';
}
