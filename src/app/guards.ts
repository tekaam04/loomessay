// Written with Claude Code
// Route guard logic (BUILD_GUIDE section 6) as a pure function so it can be
// unit-tested. <RouteGuard> calls it on every navigation and state change.
import type { SetupStepNumber } from '@/lib/types';
import type { MockUserState } from './userStore';
import { setupPath } from './routes';

/** Pages anyone can open (requirements 1 and 2). */
const PUBLIC = [/^\/styles\/?$/, /^\/hello\/?$/];

const SETUP_ROUTE_STEP: [RegExp, SetupStepNumber, string][] = [
  [/^\/setup\/schools(\/finding)?\/?$/, 1, 'schools'],
  [/^\/setup\/prompt-map\/?$/, 2, 'prompt-map'],
  [/^\/setup\/stories-by-school\/?$/, 3, 'stories-by-school'],
  [/^\/setup\/school-view(\/[^/]+)?\/?$/, 4, 'school-view'],
];

const DAILY = [
  /^\/home\/?$/,
  /^\/essays(\/.*)?$/,
  /^\/schools(\/[^/]+)?\/?$/,
  /^\/stories-by-school\/?$/,
  /^\/settings\/setup(\/.*)?$/,
];

export interface GuardContext {
  /** School that step 4 opens on when no school is in the URL. */
  defaultSchoolId: string;
}

/** Where a signed-in or signed-out user lands from `/` or after signing in. */
export function startPath(user: MockUserState, ctx: GuardContext): string {
  if (!user.signedIn) return '/sign-in';
  if (!user.onboardingDone) return '/welcome/about/1';
  if (user.setupDone) return '/home';
  if (user.setupStep === 1) return '/welcome';
  return setupPath(user.setupStep, ctx.defaultSchoolId);
}

/**
 * Returns the path to redirect to, or null when the user may open `pathname`.
 * `search` (for example "?view=school") is kept when /setup/* maps to Edit setup.
 */
export function resolveRedirect(
  pathname: string,
  search: string,
  user: MockUserState,
  ctx: GuardContext,
): string | null {
  if (PUBLIC.some((re) => re.test(pathname))) return null;
  if (pathname === '/' || pathname === '') return startPath(user, ctx);

  if (pathname.startsWith('/sign-in')) {
    return user.signedIn ? startPath(user, ctx) : null;
  }
  if (!user.signedIn) return '/sign-in';

  // Profile: any signed-in user.
  if (/^\/profile\/?$/.test(pathname)) return null;

  // Pre-setup questions: only until onboarding is finished.
  if (pathname.startsWith('/welcome/about')) {
    return user.onboardingDone ? startPath(user, ctx) : null;
  }
  if (!user.onboardingDone) return '/welcome/about/1';

  if (/^\/welcome\/?$/.test(pathname)) return null;

  const setupMatch = SETUP_ROUTE_STEP.find(([re]) => re.test(pathname));
  if (setupMatch) {
    const [, step] = setupMatch;
    if (user.setupDone) {
      // /setup/<rest> -> /settings/setup/<rest>; "finding" has no edit version.
      const rest = pathname.replace(/^\/setup\//, '').replace(/^schools\/finding\/?$/, 'schools');
      return `/settings/setup/${rest}${search}`;
    }
    if (step > user.setupStep) return setupPath(user.setupStep, ctx.defaultSchoolId);
    return null;
  }

  if (DAILY.some((re) => re.test(pathname))) {
    return user.setupDone ? null : setupPath(user.setupStep, ctx.defaultSchoolId);
  }

  // Unknown paths fall through to the Not found page.
  return null;
}
