// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { resolveRedirect, startPath } from './guards';
import type { MockUserState } from './userStore';

const ctx = { defaultSchoolId: 'penn' };
const signedOut: MockUserState = {
  signedIn: false,
  onboardingDone: false,
  setupStep: 1,
  setupDone: false,
};
const newUser: MockUserState = { ...signedOut, signedIn: true };
const step = (n: 1 | 2 | 3 | 4): MockUserState => ({
  signedIn: true,
  onboardingDone: true,
  setupStep: n,
  setupDone: false,
});
const done: MockUserState = { signedIn: true, onboardingDone: true, setupStep: 4, setupDone: true };
const go = (path: string, user: MockUserState, search = '') =>
  resolveRedirect(path, search, user, ctx);

describe('startPath', () => {
  it('sends each state to its first page', () => {
    expect(startPath(signedOut, ctx)).toBe('/sign-in');
    expect(startPath(newUser, ctx)).toBe('/welcome/about/1');
    expect(startPath(step(1), ctx)).toBe('/welcome');
    expect(startPath(step(3), ctx)).toBe('/setup/stories-by-school');
    expect(startPath(step(4), ctx)).toBe('/setup/school-view/penn');
    expect(startPath(done, ctx)).toBe('/home');
  });
});

describe('resolveRedirect', () => {
  it('lets anyone open /styles and /hello', () => {
    for (const u of [signedOut, newUser, step(2), done]) {
      expect(go('/styles', u)).toBeNull();
      expect(go('/hello', u)).toBeNull();
    }
  });

  it('sends signed-out users to sign in, and signed-in users away from it', () => {
    expect(go('/home', signedOut)).toBe('/sign-in');
    expect(go('/profile', signedOut)).toBe('/sign-in');
    expect(go('/sign-in', signedOut)).toBeNull();
    expect(go('/sign-in', done)).toBe('/home');
  });

  it('keeps users in the profile questions until onboarding is done', () => {
    expect(go('/welcome', newUser)).toBe('/welcome/about/1');
    expect(go('/setup/schools', newUser)).toBe('/welcome/about/1');
    expect(go('/welcome/about/3', newUser)).toBeNull();
    expect(go('/welcome/about/3', step(1))).toBe('/welcome');
    expect(go('/profile', newUser)).toBeNull();
  });

  it('redirects daily routes to the current setup step before setup is done', () => {
    expect(go('/home', step(2))).toBe('/setup/prompt-map');
    expect(go('/essays/g-why/limit:150', step(3))).toBe('/setup/stories-by-school');
    expect(go('/schools/penn', step(1))).toBe('/setup/schools');
    expect(go('/stories-by-school', step(4))).toBe('/setup/school-view/penn');
    expect(go('/settings/setup/prompt-map', step(2))).toBe('/setup/prompt-map');
  });

  it('allows done and current setup steps but not later ones', () => {
    expect(go('/setup/schools', step(3))).toBeNull();
    expect(go('/setup/schools/finding', step(1))).toBeNull();
    expect(go('/setup/prompt-map', step(3))).toBeNull();
    expect(go('/setup/stories-by-school', step(3))).toBeNull();
    expect(go('/setup/school-view/rice', step(3))).toBe('/setup/stories-by-school');
    expect(go('/setup/prompt-map', step(1))).toBe('/setup/schools');
  });

  it('maps /setup/* to /settings/setup/* after setup, keeping the query', () => {
    expect(go('/setup/schools', done)).toBe('/settings/setup/schools');
    expect(go('/setup/schools/finding', done)).toBe('/settings/setup/schools');
    expect(go('/setup/prompt-map', done, '?view=school')).toBe(
      '/settings/setup/prompt-map?view=school',
    );
    expect(go('/setup/school-view/rice', done)).toBe('/settings/setup/school-view/rice');
  });

  it('opens daily routes and Welcome after setup', () => {
    for (const path of [
      '/home',
      '/essays',
      '/essays/g-why',
      '/schools',
      '/schools/penn',
      '/stories-by-school',
      '/settings/setup/schools',
      '/welcome',
    ]) {
      expect(go(path, done)).toBeNull();
    }
  });

  it('sends / to the start page and leaves unknown paths for Not found', () => {
    expect(go('/', step(2))).toBe('/setup/prompt-map');
    expect(go('/nope', done)).toBeNull();
  });
});
