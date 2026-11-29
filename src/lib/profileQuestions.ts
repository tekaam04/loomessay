// Written with Claude Code
// The five pre-setup questions (BUILD_GUIDE section 8) as pure logic: titles,
// where to resume, answer options and the profile columns each screen writes.
import { browserTimeZone, findCity, type City } from './cities';

export const ABOUT_QUESTIONS = [
  'Your name',
  'Where are you applying from?',
  'When do you start college?',
  'About you',
  'Reminders',
] as const;

export const ABOUT_STEP_COUNT = ABOUT_QUESTIONS.length;

export const aboutPath = (step: number) => `/welcome/about/${step}`;

/** Keep a stored step inside 1..5 (bad or missing data restarts at 1). */
export const clampAboutStep = (step: number | null | undefined): number =>
  Number.isInteger(step) && step! >= 1 ? Math.min(step!, ABOUT_STEP_COUNT) : 1;

/**
 * Which question a URL may show. Earlier questions are open (Back); a later one
 * than the student has reached sends them to the one they reached, so a reload
 * or a typed URL never skips a question.
 */
export function allowedAboutStep(requested: number, reached: number): number {
  const max = clampAboutStep(reached);
  if (!Number.isInteger(requested) || requested < 1) return 1;
  return Math.min(requested, max);
}

/** The furthest question reached after leaving `step` forward (never goes back). */
export const reachedAfter = (step: number, reached: number) =>
  Math.max(clampAboutStep(reached), Math.min(step + 1, ABOUT_STEP_COUNT));

// ---------- Screen 1: name ----------

export const namesComplete = (first: string, last: string) =>
  first.trim() !== '' && last.trim() !== '';

// ---------- Screen 2: where from ----------

export interface PlaceAnswer {
  city: string;
  country: string;
  /** Set when the student picked a city from the list. */
  picked: City | null;
}

/**
 * city, country and time_zone for screen 2. A picked city sets its own time
 * zone; a typed city that isn't in the list keeps the browser's time zone.
 */
export function placePatch(answer: PlaceAnswer, browserTz = browserTimeZone()) {
  const city = answer.city.trim();
  const country = answer.country.trim();
  const known = answer.picked ?? (city ? findCity(city, country || null) : undefined);
  return {
    city: city || null,
    country: country || known?.country || null,
    time_zone: known?.timeZone ?? browserTz,
  };
}

/** Skipping screen 2 still sets the time zone, from the browser. */
export const skippedPlacePatch = (browserTz = browserTimeZone()) => ({ time_zone: browserTz });

// ---------- Screen 3: start college ----------

/** Graduation years offered: this year through four years out. */
export function gradYearOptions(now = new Date()): number[] {
  const y = now.getFullYear();
  return [0, 1, 2, 3, 4].map((n) => y + n);
}

/** Start terms for a graduation year: Fall that year, then Spring and Fall the next. */
export function startTermOptions(gradYear: number): string[] {
  return [`Fall ${gradYear}`, `Spring ${gradYear + 1}`, `Fall ${gradYear + 1}`];
}

/** The usual start term: Fall of the graduation year. */
export const defaultStartTerm = (gradYear: number) => `Fall ${gradYear}`;

// ---------- Screen 4: about you ----------

export const ABOUT_YOU = [
  { key: 'is_international', label: 'International applicant' },
  { key: 'is_first_gen', label: 'First-generation student' },
  { key: 'needs_aid', label: 'Need financial aid' },
] as const;

export type AboutYouKey = (typeof ABOUT_YOU)[number]['key'];

/** Continue saves every chip: on = true, off = false. (Skip leaves them null.) */
export const aboutYouPatch = (on: Partial<Record<AboutYouKey, boolean | null>>) =>
  Object.fromEntries(ABOUT_YOU.map(({ key }) => [key, on[key] === true])) as Record<
    AboutYouKey,
    boolean
  >;

// ---------- Screen 5: reminders ----------

export const REMIND_MIN = 1;
export const REMIND_MAX = 30;

/** A whole number of days from 1 to 30, or null when the input isn't one. */
export function parseRemindDays(input: string): number | null {
  if (!/^\s*\d+\s*$/.test(input)) return null;
  const n = Number(input);
  return n >= REMIND_MIN && n <= REMIND_MAX ? n : null;
}
