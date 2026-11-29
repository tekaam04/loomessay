// Written with Claude Code
// Step 1 school search and "Paste a list instead" (BUILD_GUIDE section 10).
// Pure functions over the loaded schools table: matches the full name, the
// short name and aliases, case- and accent-insensitive, so "Penn" finds the
// University of Pennsylvania first.
import type { School } from './types';
import { fold } from './cities';

export type SearchableSchool = Pick<School, 'id' | 'name' | 'shortName' | 'aliases' | 'deadlineAt'>;

/** Soonest deadline first; ties by name. */
export const byDeadline = <T extends Pick<School, 'deadlineAt' | 'name'>>(a: T, b: T) =>
  a.deadlineAt.localeCompare(b.deadlineAt) || a.name.localeCompare(b.name);

export const sortByDeadline = <T extends Pick<School, 'deadlineAt' | 'name'>>(list: T[]) =>
  [...list].sort(byDeadline);

/** Words of a name, for "word starts with" matches ("chicago" in "University of Chicago"). */
const words = (s: string) =>
  fold(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/**
 * How well a school matches a folded query (lower is better), or null:
 * 0 exact short name / alias / name, 1 short name or alias starts with it,
 * 2 full name starts with it, 3 a word starts with it, 4 it appears anywhere.
 */
function score(s: SearchableSchool, q: string): number | null {
  const shorts = [s.shortName, ...s.aliases].map(fold);
  const name = fold(s.name);
  if (shorts.includes(q) || name === q) return 0;
  if (shorts.some((x) => x.startsWith(q))) return 1;
  if (name.startsWith(q)) return 2;
  const qWords = words(q);
  const all = [s.name, s.shortName, ...s.aliases].flatMap(words);
  if (qWords.length && qWords.every((w) => all.some((x) => x.startsWith(w)))) return 3;
  if (name.includes(q) || shorts.some((x) => x.includes(q))) return 4;
  return null;
}

/** Schools matching the query, best match first (then by deadline). */
export function searchSchools<T extends SearchableSchool>(
  schools: T[],
  query: string,
  limit = 8,
): T[] {
  const q = fold(query).replace(/\s+/g, ' ');
  if (!q) return [];
  return schools
    .map((s) => ({ s, n: score(s, q) }))
    .filter((x): x is { s: T; n: number } => x.n !== null)
    .sort((a, b) => a.n - b.n || byDeadline(a.s, b.s))
    .slice(0, limit)
    .map((x) => x.s);
}

/** Strip list markers people paste: "1.", "-", "•", "*", trailing commas. */
export const cleanListLine = (line: string) =>
  line
    .replace(/^\s*(?:\d+[.)]|[-–•*·])\s*/, '')
    .replace(/[,;]+\s*$/, '')
    .trim();

/**
 * The one school a pasted line means, or undefined: an exact name, short name or
 * alias, or else a single school whose short name, alias or full name starts
 * with the line. Anything ambiguous is reported as not recognized.
 */
export function matchSchoolLine<T extends SearchableSchool>(
  schools: T[],
  line: string,
): T | undefined {
  const q = fold(cleanListLine(line)).replace(/^the\s+/, '');
  if (!q) return undefined;
  const scored = schools
    .map((s) => ({ s, n: score(s, q) }))
    .filter((x): x is { s: T; n: number } => x.n !== null && x.n <= 2);
  const exact = scored.filter((x) => x.n === 0);
  const pool = exact.length ? exact : scored;
  return pool.length === 1 ? pool[0]!.s : undefined;
}

export interface PastedList<T> {
  /** Recognized schools, in pasted order, each once. */
  recognized: T[];
  /** Lines that matched no school (as typed, cleaned of list markers). */
  unmatched: string[];
}

/** One school per line (BUILD_GUIDE section 10). Blank lines are ignored. */
export function parseSchoolList<T extends SearchableSchool>(
  schools: T[],
  text: string,
): PastedList<T> {
  const recognized: T[] = [];
  const unmatched: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = cleanListLine(raw);
    if (!line) continue;
    const s = matchSchoolLine(schools, line);
    if (!s) unmatched.push(line);
    else if (!recognized.includes(s)) recognized.push(s);
  }
  return { recognized, unmatched };
}

/** "1 school, 2 prompts" style counts. */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
