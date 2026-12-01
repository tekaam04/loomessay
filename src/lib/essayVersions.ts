// Written with Claude Code
// Essays derived from the student's data (BUILD_GUIDE sections 7 and 15).
// Never stored; recomputed from the store.
//
// - The essays in a group are its prompts (one per prompt, sorted by deadline).
// - Version tabs: Base draft, then one tab per school in the group, even when
//   schools share a word limit ("Penn 150", "Rice 150"), in deadline order.
//   Every version is a 'school:<id>' draft.
// - A school tab with no saved draft shows the base draft ("Copied from base");
//   the editor saves that copy the first time the tab is opened, and from then
//   on it is edited separately. A school with its own story (an override)
//   gets an own-story tab instead, which never copies the base.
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
  /** 'base', 'school:<schoolId>' or 'main'. */
  key: string;
  /** 'school' copies the base; 'own' is an own-story draft that doesn't. */
  kind: 'base' | 'school' | 'own' | 'main';
  /** "Base draft", "Penn 150", "Penn (own story)". */
  label: string;
  /** "Penn 150" or "Main essay 650", for the counts after a paste; '' for the base. */
  short: string;
  /** null for the base draft (it shows a plain word count). */
  limit: number | null;
  /** The school that reads this version (none for the base draft). */
  schoolIds: string[];
  /** That school's own prompts in this group, so the version can answer its wording. */
  prompts: { text: string; wordLimit: number }[];
}

export interface GroupEssay {
  promptId: string;
  school: EssaySchool;
  text: string;
  wordLimit: number;
  /** Always the school's version: 'school:<schoolId>'. */
  versionKey: string;
  /** The school tells its own story here. */
  ownStory: boolean;
}

export const schoolKey = (schoolId: string) => `school:${schoolId}`;
/** Old one-version-per-word-limit key, kept only to redirect old links. */
export const limitKey = (limit: number) => `limit:${limit}`;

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
      versionKey: schoolKey(p.schoolId),
      ownStory: overridden.has(p.schoolId),
    }))
    .sort((a, b) => byDeadline(a.school, b.school) || b.wordLimit - a.wordLimit);
}

const uniq = <T>(list: T[]) => [...new Set(list)];

/** Base draft, then one tab per school in deadline order. */
export function versionTabs(input: EssayInput, groupId: string): VersionTab[] {
  const essays = groupEssays(input, groupId);
  const schools = uniq(essays.map((e) => e.school));
  return [
    {
      key: BASE_KEY,
      kind: 'base',
      label: 'Base draft',
      short: '',
      limit: null,
      schoolIds: [],
      prompts: [],
    },
    ...schools.map((school): VersionTab => {
      const mine = essays.filter((e) => e.school.id === school.id);
      // A school with two prompts in this group writes to the stricter limit.
      const limit = Math.min(...mine.map((e) => e.wordLimit));
      const own = mine[0]!.ownStory;
      return {
        key: schoolKey(school.id),
        kind: own ? 'own' : 'school',
        label: own ? `${school.shortName} (own story)` : `${school.shortName} ${limit}`,
        short: `${school.shortName} ${limit}`,
        limit,
        schoolIds: [school.id],
        prompts: mine.map((e) => ({ text: e.text, wordLimit: e.wordLimit })),
      };
    }),
  ];
}

/** The main essay's one tab. */
export const mainEssayTab = (limit: number, schoolIds: string[]): VersionTab => ({
  key: MAIN_KEY,
  kind: 'main',
  label: `Main essay, ${limit} words`,
  short: `Main essay ${limit}`,
  limit,
  schoolIds,
  prompts: [],
});

const findDraft = (input: Pick<EssayInput, 'drafts'>, groupId: string | null, key: string) =>
  input.drafts.find((d) => d.groupId === groupId && d.versionKey === key);

/** The text a tab shows: its own draft, or for a school tab with none yet, the base draft. */
export function tabBody(
  input: Pick<EssayInput, 'drafts'>,
  groupId: string | null,
  tab: VersionTab,
) {
  const own = findDraft(input, groupId, tab.key);
  if (own) return { body: own.body, copiedFromBase: false, saved: true };
  if (tab.kind === 'school') {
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
  if (own?.complete || (!own && tab.kind === 'school' && base?.complete)) return 'complete';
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

/** One row of the essay group pop-up: one school's essay and its own version. */
export interface EssayRow extends GroupEssay {
  /** "Penn version" or "Own story". */
  versionLabel: string;
  status: EssayStatus;
  limitStatus: WordLimitStatus;
}

/** Every essay in the group, soonest deadline first, each with its school's version. */
export function essayRows(input: EssayInput, group: Pick<EssayGroup, 'id'>): EssayRow[] {
  const tabs = new Map(versionTabs(input, group.id).map((t) => [t.key, t]));
  return groupEssays(input, group.id).map((e) => {
    const tab = tabs.get(e.versionKey)!;
    return {
      ...e,
      versionLabel: e.ownStory ? 'Own story' : `${e.school.shortName} version`,
      status: versionStatus(input, group.id, tab),
      limitStatus: wordLimitStatus(wordCount(tabBody(input, group.id, tab).body), e.wordLimit),
    };
  });
}

/** "5 prompts covering 5 schools, 3 due Nov 15". */
export function essaySummary(
  essays: GroupEssay[],
  formatDate: (iso: string | null) => string,
): string {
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

/**
 * After a paste: "170 words. Penn 150 needs 20 cut, Rice 200 fits, Duke 250
 * has room for 80." against each version, in tab order.
 */
export function pasteSummary(count: number, versions: { label: string; limit: number }[]): string {
  const head = `${count} ${count === 1 ? 'word' : 'words'}.`;
  const parts = versions.map(({ label, limit }) => {
    const s = wordLimitStatus(count, limit);
    if (s.kind === 'fits') return `${label} fits`;
    if (s.kind === 'room') return `${label} has room for ${s.n}`;
    return `${label} needs ${s.n} cut`;
  });
  return parts.length ? `${head} ${parts.join(', ')}.` : head;
}

/** URL piece for a version: none for base, "school-<id>" for a school's version. */
export function versionSlug(key: string): string | null {
  if (key === BASE_KEY || key === MAIN_KEY) return null;
  if (key.startsWith('school:')) return `school-${key.slice('school:'.length)}`;
  return key;
}

/**
 * Reverse of versionSlug; also accepts raw keys. An old link to a word limit
 * ("/150") gives 'limit:150', which the editor sends to that limit's first school.
 */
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
