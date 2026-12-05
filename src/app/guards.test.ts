// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { resolveRedirect, startPath } from './guards';
import type { GuardState } from './userStore';

const signedOut: GuardState = {
  signedIn: false,
  onboardingDone: false,
  setupStep: 1,
  setupDone: false,
};
const newUser: GuardState = { ...signedOut, signedIn: true };
const step = (n: 1 | 2 | 3 | 4): GuardState => ({
  signedIn: true,
  onboardingDone: true,
  setupStep: n,
  setupDone: false,
});
const done: GuardState = { signedIn: true, onboardingDone: true, setupStep: 4, setupDone: true };
const go = (path: string, user: GuardState, search = '') => resolveRedirect(path, search, user);

describe('startPath', () => {
  it('sends each state to its first page', () => {
    expect(startPath(signedOut)).toBe('/sign-in');
    expect(startPath(newUser)).toBe('/welcome/about/1');
    expect(startPath(step(1))).toBe('/welcome');
    expect(startPath(step(2))).toBe('/setup/main-essay');
    expect(startPath(step(3))).toBe('/setup/prompt-groups');
    expect(startPath(step(4))).toBe('/setup/stories-by-school');
    expect(startPath(done)).toBe('/home');
  });
});

describe('resolveRedirect', () => {
  it('lets anyone open /styles and /hello', () => {
    for (const u of [signedOut, newUser, step(2), done]) {
      expect(go('/styles', u)).toBeNull();
      expect(go('/hello', u)).toBeNull();
    }
  });

  it('shows the landing page at / when signed out, and the start page when signed in', () => {
    expect(go('/', signedOut)).toBeNull();
    expect(go('/', newUser)).toBe('/welcome/about/1');
    expect(go('/', step(1))).toBe('/welcome');
    expect(go('/', step(2))).toBe('/setup/main-essay');
    expect(go('/', done)).toBe('/home');
  });

  it('sends signed-out users to sign in, and signed-in users away from it', () => {
    expect(go('/home', signedOut)).toBe('/sign-in');
    expect(go('/profile', signedOut)).toBe('/sign-in');
    expect(go('/sign-in', signedOut)).toBeNull();
    expect(go('/sign-in', done)).toBe('/home');
  });

  it('sends a brand-new user to question 1, whatever the sign-in method', () => {
    // An email (magic link) user starts exactly like a Google user: signed in,
    // onboarding_done false, about_step 1 (blank names don't change the route).
    const emailUser: GuardState = { ...newUser, aboutStep: 1 };
    for (const path of [
      '/',
      '/sign-in',
      '/welcome',
      '/home',
      '/setup/schools',
      '/essays',
      '/schools',
    ])
      expect(go(path, emailUser), path).toBe('/welcome/about/1');
    expect(go('/welcome/about/1', emailUser)).toBeNull();
    expect(startPath(emailUser)).toBe('/welcome/about/1');
  });

  it('resumes the profile questions at the furthest one reached', () => {
    const at3 = { ...newUser, aboutStep: 3 };
    expect(startPath(at3)).toBe('/welcome/about/3');
    expect(go('/', at3)).toBe('/welcome/about/3');
    expect(go('/welcome', at3)).toBe('/welcome/about/3');
    expect(go('/welcome/about/2', at3)).toBeNull(); // Back is open
    expect(go('/welcome/about/5', at3)).toBe('/welcome/about/3'); // can't skip ahead by URL
    expect(go('/welcome/about/x', at3)).toBe('/welcome/about/1');
  });

  it('keeps users in the profile questions until onboarding is done', () => {
    expect(go('/welcome', newUser)).toBe('/welcome/about/1');
    expect(go('/setup/schools', newUser)).toBe('/welcome/about/1');
    expect(go('/welcome/about/3', newUser)).toBe('/welcome/about/1');
    expect(go('/welcome/about/3', { ...newUser, aboutStep: 3 })).toBeNull();
    expect(go('/welcome/about/3', step(1))).toBe('/welcome');
    expect(go('/profile', newUser)).toBeNull();
  });

  it('redirects daily routes to the current setup step before setup is done', () => {
    expect(go('/home', step(2))).toBe('/setup/main-essay');
    expect(go('/essays/g-why/limit:150', step(3))).toBe('/setup/prompt-groups');
    expect(go('/schools/penn', step(1))).toBe('/setup/schools');
    expect(go('/stories-by-school', step(4))).toBe('/setup/stories-by-school');
    expect(go('/settings/setup/main-essay', step(2))).toBe('/setup/main-essay');
  });

  it('allows done and current setup steps but not later ones', () => {
    expect(go('/setup/schools', step(3))).toBeNull();
    expect(go('/setup/main-essay', step(2))).toBeNull();
    expect(go('/setup/main-essay', step(1))).toBe('/setup/schools');
    // Finding your prompts is reached from the Main essay step.
    expect(go('/setup/schools/finding', step(2))).toBeNull();
    expect(go('/setup/schools/finding', step(1))).toBe('/setup/schools');
    expect(go('/setup/prompt-groups', step(2))).toBe('/setup/main-essay');
    expect(go('/setup/prompt-groups', step(3))).toBeNull();
    expect(go('/setup/stories-by-school', step(3))).toBe('/setup/prompt-groups');
    expect(go('/setup/stories-by-school', step(4), '?view=rice')).toBeNull();
  });

  it('maps /setup/* to /settings/setup/* after setup, keeping the query', () => {
    expect(go('/setup/schools', done)).toBe('/settings/setup/schools');
    expect(go('/setup/main-essay', done)).toBe('/settings/setup/main-essay');
    expect(go('/setup/schools/finding', done)).toBe('/settings/setup/main-essay');
    expect(go('/setup/prompt-groups', done, '?view=school')).toBe(
      '/settings/setup/prompt-groups?view=school',
    );
    expect(go('/setup/stories-by-school', done, '?view=rice')).toBe(
      '/settings/setup/stories-by-school?view=rice',
    );
  });

  it('opens daily routes and Welcome after setup', () => {
    for (const path of [
      '/home',
      '/essays',
      '/essays/g-why',
      '/schools',
      '/schools/penn',
      '/stories-by-school',
      '/settings/setup/main-essay',
      '/welcome',
    ]) {
      expect(go(path, done)).toBeNull();
    }
  });

  it('sends / to the start page and leaves unknown and removed paths for Not found', () => {
    expect(go('/', step(3))).toBe('/setup/prompt-groups');
    expect(go('/nope', done)).toBeNull();
    expect(go('/setup/school-view/rice', step(4))).toBeNull();
  });
});
