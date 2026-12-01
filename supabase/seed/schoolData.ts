// Written with Claude Code
// Pure logic behind the school seed (Issues log #9): reading Common App's
// first-year requirements grid from positioned PDF text, matching names to
// College Scorecard schools, and merging both with Loom's verified schools.
// Scripts do the I/O (fetch-scorecard.ts, parse-commonapp-grid.ts,
// build-seed.ts); everything here is tested in schoolData.test.ts.
import type { School } from '../../src/lib/types';
import { easternToUtc } from '../../src/lib/addedSchools';
import type { Round } from '../../src/lib/rounds';

// ---------- Inputs ----------

/** One College Scorecard school (supabase/seed/data/scorecard.json). */
export interface ScorecardSchool {
  unitId: number;
  name: string;
  /** Scorecard's alias field: free text, sometimes several names separated by commas. */
  alias: string | null;
  city: string;
  state: string;
}

/** A piece of text on a PDF page, in PDF points from the bottom-left corner. */
export interface TextItem {
  x: number;
  y: number;
  str: string;
}

/** One college row of the grid. Dates are YYYY-MM-DD as printed (Eastern). */
export interface GridRow {
  name: string;
  page: number;
  dates: Partial<Record<Round, string>>;
  /** The RD column says "Rolling". */
  rolling: boolean;
  /** Anything in a date column that wasn't a date or "Rolling" (kept for the report). */
  other: string[];
}

// ---------- Reading the grid ----------

/**
 * Column bands of the 2026–27 grid, in points. Headers sit at ED 121, EDII 149,
 * EA 179, EAII 207, REA 237, RD/Rolling 263; values start a little left of them.
 */
const DATE_COLUMNS: [Round, number, number][] = [
  ['ed1', 105, 135],
  ['ed2', 135, 165],
  ['ea', 165, 195],
  ['ea2', 195, 225],
  ['rea', 225, 250],
  ['rd', 250, 290],
];
const SCHOOL_TYPES = new Set(['Coed', 'Women', 'Men', 'Coordinate']);
/** Rows above this are the page header; below FOOTER_Y the page number. */
const HEADER_Y = 515;
const FOOTER_Y = 30;
/** A wrapped name line sits within this many points of its row's data line. */
const ROW_REACH = 12;

/** "11/1/2026" → "2026-11-01"; anything else → null. */
export function gridDate(s: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [, mo, d, y] = m;
  return `${y}-${mo!.padStart(2, '0')}-${d!.padStart(2, '0')}`;
}

/**
 * The college rows on one page. A row is anchored on its school type
 * ("Coed", "Women", ...) in the type column; name lines (left column) and
 * deadline cells join the nearest anchor.
 */
export function parseGridPage(items: TextItem[], page: number): GridRow[] {
  const body = items.filter((i) => i.str.trim() && i.y < HEADER_Y && i.y > FOOTER_Y);
  const anchors = body
    .filter((i) => i.x >= 78 && i.x < 100 && SCHOOL_TYPES.has(i.str.trim()))
    .map((i) => i.y)
    .sort((a, b) => b - a);
  const nearest = (y: number) => {
    let best: number | null = null;
    for (const a of anchors)
      if (Math.abs(a - y) <= ROW_REACH && (best === null || Math.abs(a - y) < Math.abs(best - y)))
        best = a;
    return best;
  };
  const rows = new Map<number, { names: TextItem[]; cells: TextItem[] }>(
    anchors.map((a) => [a, { names: [], cells: [] }]),
  );
  for (const i of body) {
    const a = nearest(i.y);
    if (a === null) continue;
    if (i.x < 78) rows.get(a)!.names.push(i);
    else if (i.x >= 105 && i.x < 290) rows.get(a)!.cells.push(i);
  }
  return anchors.map((a) => {
    const { names, cells } = rows.get(a)!;
    const name = names
      .sort((p, q) => q.y - p.y || p.x - q.x)
      .map((n) => n.str.trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    const row: GridRow = { name, page, dates: {}, rolling: false, other: [] };
    for (const c of cells) {
      const col = DATE_COLUMNS.find(([, lo, hi]) => c.x >= lo && c.x < hi)?.[0];
      const v = c.str.trim();
      const date = gridDate(v);
      if (col && date) row.dates[col] = date;
      else if (col === 'rd' && /^rolling$/i.test(v)) row.rolling = true;
      else row.other.push(v);
    }
    return row;
  });
}

// ---------- Names ----------

/** Lowercase, no accents or punctuation, "&" → "and", "St." → "saint", no leading "The". */
export function norm(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[&+]/g, ' and ')
    .replace(/['’`.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bst\b/g, 'saint')
    .replace(/^the /, '')
    .trim();
}

/** Scorecard's alias text as a list ("UAB, UA Birmingham" → two names). */
export function splitAliases(alias: string | null): string[] {
  if (!alias) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const a of alias.split(/[,;|]/)) {
    const t = a.trim().replace(/\s+/g, ' ');
    if (!t || t.length > 60 || seen.has(t.toLowerCase())) continue;
    seen.add(t.toLowerCase());
    out.push(t);
  }
  return out;
}

/** "Saint Louis University-Main Campus" → "Saint Louis University". */
const stripCampus = (name: string) => name.replace(/\s*-\s*Main Campus$/i, '').trim();

/**
 * A short name for a new school: the name itself when it is short enough to
 * read at a glance, else a short Scorecard alias, else the name.
 */
export function shortNameFor(name: string, aliases: string[]): string {
  const clean = stripCampus(name).replace(/^The\s+/, '');
  if (clean.length <= 30) return clean;
  const short = aliases.find((a) => a.length <= 14 && !/\s{2,}/.test(a));
  return short ?? clean;
}

// ---------- Matching ----------

export interface GridName {
  /** The name with any trailing "(XX)" state or "(ACM)" abbreviation removed. */
  name: string;
  state: string | null;
  abbr: string | null;
}

/** "Anderson University (IN)" → name + state hint; "… – now University of Redlands" → the old name. */
export function splitGridName(raw: string): GridName {
  let name = raw.replace(/\s+[–-]\s+now\s.*$/i, '').trim();
  let state: string | null = null;
  let abbr: string | null = null;
  const m = /\s*\(([^)]+)\)\s*$/.exec(name);
  if (m) {
    name = name.slice(0, m.index).trim();
    if (/^[A-Z]{2}$/.test(m[1]!)) state = m[1]!;
    else abbr = m[1]!;
  }
  return { name, state, abbr };
}

export interface Matcher<T> {
  /** The one school a name means, or why there isn't one. */
  match(
    name: string,
    state?: string | null,
  ): { school: T } | { school: null; reason: 'none' | 'ambiguous'; candidates: T[] };
}

/**
 * Exact normalized name first, then the name without a "-Main Campus" or
 * "-City" campus suffix, then a unique alias. A state hint narrows each step.
 * Ties between campuses go to "Main Campus" when there is one.
 */
export function makeMatcher<T extends { name: string; state: string; aliases: string[] }>(
  schools: T[],
): Matcher<T> {
  const byName = new Map<string, T[]>();
  const byBase = new Map<string, T[]>();
  const byAlias = new Map<string, T[]>();
  const add = (m: Map<string, T[]>, k: string, s: T) => {
    if (!k) return;
    const list = m.get(k) ?? [];
    if (!list.includes(s)) list.push(s);
    m.set(k, list);
  };
  for (const s of schools) {
    add(byName, norm(s.name), s);
    add(byName, norm(stripCampus(s.name)), s);
    const dash = s.name.split(/\s*-\s*/)[0]!;
    if (dash !== s.name) add(byBase, norm(dash), s);
    for (const a of s.aliases) add(byAlias, norm(a), s);
  }
  return {
    match(name, state) {
      const key = norm(name);
      const inState = (l: T[] | undefined) => (l ?? []).filter((s) => !state || s.state === state);
      for (const pool of [byName, byBase, byAlias]) {
        const found = inState(pool.get(key));
        if (found.length === 1) return { school: found[0]! };
        if (found.length > 1) {
          const main = found.filter((s) => /-\s*Main Campus$/i.test(s.name));
          if (main.length === 1) return { school: main[0]! };
          return { school: null, reason: 'ambiguous', candidates: found };
        }
      }
      return { school: null, reason: 'none', candidates: [] };
    },
  };
}

// ---------- Merging ----------

export const GRID_SOURCE_URL = 'https://content.commonapp.org/Files/ReqGrid.pdf';

export interface SeedDeadline {
  round: Round;
  deadlineAt: string;
  sourceUrl: string | null;
  verifiedOn: string | null;
}

/** A row of the schools seed, plus its round deadlines. */
export interface SeedSchool extends Omit<School, 'deadlineAt' | 'addedBy' | 'deadlines'> {
  deadlineAt: string | null;
  scorecardId: number | null;
  deadlines: SeedDeadline[];
}

export interface MatchedGridRow {
  row: GridRow;
  unitId: number | null;
  /** A Loom school id when the row matched a verified school directly. */
  schoolId?: string;
}

export interface MergeReport {
  /** Verified schools and the Scorecard unit id each was merged with (null = none found). */
  verified: { id: string; unitId: number | null }[];
  added: number;
  matchedGrid: number;
  unmatchedGrid: { name: string; page: number; reason: string }[];
  /** Verified Regular dates that differ from the grid (ours are kept). */
  rdDifferences: { id: string; ours: string; grid: string }[];
  /** Verified schools whose application changed to the Common App because the grid lists them. */
  nowCommonApp: string[];
}

export interface MergeInput {
  verified: School[];
  /** Verified school id → the official page its deadline was checked against. */
  verifiedSourceUrl: (id: string) => string | null;
  verifiedOn: string;
  scorecard: ScorecardSchool[];
  grid: GridRow[];
  gridFetchedOn: string;
  /** Hand matches for names the rules can't settle: grid name → unit id (null = skip). */
  gridOverrides: Record<string, number | null>;
  /** Hand matches for verified schools: Loom id → unit id. */
  verifiedOverrides: Record<string, number>;
}

/**
 * Loom's verified schools keep every field (name, short name, aliases,
 * application, Regular date, prompts); they gain a Scorecard id, Scorecard
 * aliases they lack, and the grid's other rounds. Every other Scorecard school
 * is added with needsStudentPrompts. Grid-listed schools use the Common App;
 * the rest their own application.
 */
export function mergeSchools(input: MergeInput): { schools: SeedSchool[]; report: MergeReport } {
  const report: MergeReport = {
    verified: [],
    added: 0,
    matchedGrid: 0,
    unmatchedGrid: [],
    rdDifferences: [],
    nowCommonApp: [],
  };
  const sc = input.scorecard.map((s) => ({ ...s, aliases: splitAliases(s.alias) }));
  const scById = new Map(sc.map((s) => [s.unitId, s]));
  const scMatcher = makeMatcher(sc);

  // Verified schools → Scorecard ids.
  const verifiedUnit = new Map<string, number>();
  for (const v of input.verified) {
    if (v.addedBy) continue;
    let unit: number | null = input.verifiedOverrides[v.id] ?? null;
    if (unit === null) {
      const m = scMatcher.match(v.name, v.state);
      if (m.school) unit = m.school.unitId;
    }
    if (unit !== null && scById.has(unit)) verifiedUnit.set(v.id, unit);
    report.verified.push({ id: v.id, unitId: unit !== null && scById.has(unit) ? unit : null });
  }
  const verifiedByUnit = new Map([...verifiedUnit].map(([id, u]) => [u, id]));

  // Grid rows → Scorecard ids (or a verified school with no Scorecard match).
  const verifiedMatcher = makeMatcher(input.verified.filter((v) => !v.addedBy));
  const gridByUnit = new Map<number, GridRow>();
  const gridByVerified = new Map<string, GridRow>();
  for (const row of input.grid) {
    const g = splitGridName(row.name);
    let unit: number | null | undefined = input.gridOverrides[row.name];
    if (unit === null) {
      report.unmatchedGrid.push({ name: row.name, page: row.page, reason: 'skipped by hand' });
      continue;
    }
    let verifiedId: string | undefined;
    let reason = "not in the Scorecard list (outside the US, or not mainly a bachelor's school)";
    if (unit === undefined) {
      const m = scMatcher.match(g.name, g.state);
      if (m.school) unit = m.school.unitId;
      else {
        if (m.reason === 'ambiguous')
          reason = `more than one school with this name: ${m.candidates
            .map((c) => `${c.name} (${c.city}, ${c.state})`)
            .join('; ')}`;
        const v = verifiedMatcher.match(g.name, g.state);
        if (v.school) verifiedId = v.school.id;
      }
    }
    if (unit !== undefined && unit !== null && !scById.has(unit)) unit = undefined;
    const key = unit ?? verifiedId;
    if (key === undefined) {
      report.unmatchedGrid.push({ name: row.name, page: row.page, reason });
      continue;
    }
    if (typeof key === 'number' ? gridByUnit.has(key) : gridByVerified.has(key)) {
      report.unmatchedGrid.push({
        name: row.name,
        page: row.page,
        reason: 'another grid row already matched the same school',
      });
      continue;
    }
    if (typeof key === 'number') gridByUnit.set(key, row);
    else gridByVerified.set(key, row);
    report.matchedGrid++;
  }

  const gridDeadlines = (row: GridRow | undefined): SeedDeadline[] =>
    row
      ? (Object.entries(row.dates) as [Round, string][]).map(([round, date]) => ({
          round,
          deadlineAt: easternToUtc(date),
          sourceUrl: GRID_SOURCE_URL,
          verifiedOn: input.gridFetchedOn,
        }))
      : [];

  const mergeAliases = (own: string[], extra: string[], name: string, short: string) => {
    const seen = new Set([name, short, ...own].map((a) => a.toLowerCase()));
    return [
      ...own,
      ...extra.filter((a) => !seen.has(a.toLowerCase()) && seen.add(a.toLowerCase())),
    ];
  };

  const schools: SeedSchool[] = [];
  for (const v of input.verified) {
    if (v.addedBy) continue;
    const unit = verifiedUnit.get(v.id) ?? null;
    const s = unit !== null ? scById.get(unit) : undefined;
    const row = (unit !== null ? gridByUnit.get(unit) : undefined) ?? gridByVerified.get(v.id);
    const deadlines = gridDeadlines(row).filter((d) => d.round !== 'rd');
    if (v.deadlineAt)
      deadlines.push({
        round: 'rd',
        deadlineAt: v.deadlineAt,
        sourceUrl: input.verifiedSourceUrl(v.id),
        verifiedOn: input.verifiedOn,
      });
    if (row?.dates.rd && v.deadlineAt) {
      const grid = easternToUtc(row.dates.rd);
      if (grid !== v.deadlineAt) report.rdDifferences.push({ id: v.id, ours: v.deadlineAt, grid });
    }
    if (row && v.application !== 'common_app') report.nowCommonApp.push(v.id);
    schools.push({
      id: v.id,
      name: v.name,
      shortName: v.shortName,
      aliases: mergeAliases(v.aliases, s?.aliases ?? [], v.name, v.shortName),
      city: v.city,
      state: v.state,
      application: row ? 'common_app' : v.application,
      deadlineAt: v.deadlineAt,
      needsStudentPrompts: v.needsStudentPrompts ?? false,
      scorecardId: unit,
      deadlines,
    });
  }

  for (const s of sc) {
    if (verifiedByUnit.has(s.unitId)) continue;
    const row = gridByUnit.get(s.unitId);
    const deadlines = gridDeadlines(row);
    const name = stripCampus(s.name);
    const shortName = shortNameFor(s.name, s.aliases);
    schools.push({
      id: `sc-${s.unitId}`,
      name,
      shortName,
      aliases: mergeAliases([], s.aliases, name, shortName),
      city: s.city,
      state: s.state,
      application: row ? 'common_app' : 'own',
      deadlineAt: deadlines.find((d) => d.round === 'rd')?.deadlineAt ?? null,
      needsStudentPrompts: true,
      scorecardId: s.unitId,
      deadlines,
    });
    report.added++;
  }
  return { schools, report };
}
