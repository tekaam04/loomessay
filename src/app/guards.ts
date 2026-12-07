// Written with Claude Code
// Route guard logic (BUILD_GUIDE section 6) as a pure function so it can be
// unit-tested. <RouteGuard> calls it on every navigation and state change.
import type { SetupStepNumber } from '@/lib/types';
import type { GuardState } from './userStore';
import { setupPath } from './routes';
import { aboutPath, allowedAboutStep, clampAboutStep } from '@/lib/profileQuestions';

/** Pages anyone can open (requirements 1 and 2, and the legal pages). */
const PUBLIC = [/^\/styles\/?$/, /^\/hello\/?$/, /^\/privacy\/?$/, /^\/terms\/?$/];

export const isPublicPath = (pathname: string) => PUBLIC.some((re) => re.test(pathname));

/**
 * Setup routes and the step each belongs to. "Finding your prompts" is
 * reached from the Main essay step, so it counts as step 2.
 */
const SETUP_ROUTE_STEP: [RegExp, SetupStepNumber][] = [
  [/^\/setup\/schools\/?$/, 1],
  [/^\/setup\/main-essay\/?$/, 2],
  [/^\/setup\/schools\/finding\/?$/, 2],
  [/^\/setup\/prompt-groups\/?$/, 3],
  [/^\/setup\/stories-by-school\/?$/, 4],
];

const DAILY = [
  /^\/home\/?$/,
  /^\/essays(\/.*)?$/,
  /^\/schools(\/[^/]+)?\/?$/,
  /^\/stories-by-school\/?$/,
  /^\/settings\/setup(\/.*)?$/,
];

/** Where a user lands from `/` or after signing in. */
export function startPath(user: GuardState): string {
  if (!user.signedIn) return '/sign-in';
  if (!user.onboardingDone) return aboutPath(clampAboutStep(user.aboutStep));
  if (user.setupDone) return '/home';
  if (user.setupStep === 1) return '/welcome';
  return setupPath(user.setupStep);
}

/**
 * Returns the path to redirect to, or null when the user may open `pathname`.
 * `search` (for example "?view=school" or "?view=penn") is kept when /setup/*
 * maps to Edit setup.
 */
export function resolveRedirect(pathname: string, search: string, user: GuardState): string | null {
  if (isPublicPath(pathname)) return null;
  // Signed out, "/" is the landing page; signed in, it sends you to your start page.
  if (pathname === '/' || pathname === '') return user.signedIn ? startPath(user) : null;

  if (pathname.startsWith('/sign-in')) {
    return user.signedIn ? startPath(user) : null;
  }
  if (!user.signedIn) return '/sign-in';

  // Profile: any signed-in user.
  if (/^\/profile\/?$/.test(pathname)) return null;

  // Pre-setup questions: only until onboarding is finished.
  // Earlier questions are open (Back); later ones resume at the furthest reached.
  const about = /^\/welcome\/about\/([^/]+)\/?$/.exec(pathname);
  if (about || pathname.startsWith('/welcome/about')) {
    if (user.onboardingDone) return startPath(user);
    const requested = Number(about?.[1]);
    const allowed = allowedAboutStep(requested, clampAboutStep(user.aboutStep));
    return allowed === requested ? null : aboutPath(allowed);
  }
  if (!user.onboardingDone) return startPath(user);

  if (/^\/welcome\/?$/.test(pathname)) return null;

  const setupMatch = SETUP_ROUTE_STEP.find(([re]) => re.test(pathname));
  if (setupMatch) {
    const [, step] = setupMatch;
    if (user.setupDone) {
      // /setup/<step> -> /settings/setup/<step>; "finding" has no edit version.
      const slug = pathname
        .replace(/^\/setup\//, '')
        .replace(/\/$/, '')
        .replace(/^schools\/finding$/, 'main-essay');
      return `/settings/setup/${slug}${search}`;
    }
    if (step > user.setupStep) return setupPath(user.setupStep);
    return null;
  }

  if (DAILY.some((re) => re.test(pathname))) {
    return user.setupDone ? null : setupPath(user.setupStep);
  }

  // Unknown paths (including the old /setup/school-view/*) fall through to Not found.
  return null;
}
