// Written with Claude Code
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useUserStore } from '@/app/userStore';
import { seedStudentStore } from '@/test/studentFixture';
import { demoProfile } from '@/lib/mock';
import { reachedAfter } from '@/lib/profileQuestions';
import type { Profile } from '@/lib/types';

vi.mock('@/lib/data', () => ({ fetchHelloRow: async () => null }));

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname + loc.search}</output>;
}
const currentPath = () => screen.getByTestId('path').textContent;

const fresh: Profile = {
  ...demoProfile,
  city: null,
  country: null,
  emailReminders: false,
  onboardingDone: false,
};

/** saveAbout as the store does it, without Supabase: records the patch, moves about_step. */
const saveAbout = vi.fn(async (step: number, patch: Record<string, unknown>) => {
  const s = useUserStore.getState();
  useUserStore.setState({
    aboutStep: reachedAfter(step, s.aboutStep ?? 1),
    onboardingDone: patch.onboarding_done === true || s.onboardingDone,
  });
  return true;
});

function start(path: string, profile: Profile, aboutStep = 1) {
  useUserStore.setState({
    authReady: true,
    signedIn: true,
    userId: profile.id,
    profile,
    onboardingDone: false,
    aboutStep,
    setupStep: 1,
    setupDone: false,
    saveAbout,
  });
  seedStudentStore();
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <PathSpy />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  saveAbout.mockClear();
});

describe('pre-setup questions', () => {
  it('a Google user only confirms their name', async () => {
    const user = userEvent.setup();
    start('/welcome/about/1', fresh);
    expect(await screen.findByText('1 of 3')).toBeInTheDocument();
    expect(screen.getByLabelText('First name')).toHaveValue('Hiwot');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(saveAbout).toHaveBeenCalledWith(1, { first_name: 'Hiwot', last_name: 'Berhe' });
    await waitFor(() => expect(currentPath()).toBe('/welcome/about/2'));
    expect(screen.getByText('2 of 3')).toBeInTheDocument();
  });

  it('an email user cannot continue without both names', async () => {
    const user = userEvent.setup();
    start('/welcome/about/1', { ...fresh, firstName: '', lastName: '' });
    const cont = await screen.findByRole('button', { name: 'Continue' });
    expect(cont).toBeDisabled();
    await user.type(screen.getByLabelText('First name'), 'Abebe');
    expect(cont).toBeDisabled();
    await user.type(screen.getByLabelText('Last name'), 'Kebede');
    expect(cont).toBeEnabled();
  });

  it('picks a city from the list and saves its time zone', async () => {
    const user = userEvent.setup();
    start('/welcome/about/2', fresh, 2);
    await user.type(await screen.findByRole('combobox', { name: 'City' }), 'Mek');
    await user.click(await screen.findByRole('option', { name: /Mekelle/ }));
    expect(screen.getByLabelText('Country')).toHaveValue('Ethiopia');
    expect(screen.getByText(/your time zone: Addis Ababa/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(saveAbout).toHaveBeenCalledWith(2, {
      city: 'Mekelle',
      country: 'Ethiopia',
      time_zone: 'Africa/Addis_Ababa',
    });
  });

  it('"Skip the rest" saves the browser time zone, finishes and opens Welcome', async () => {
    const user = userEvent.setup();
    start('/welcome/about/2', fresh, 2);
    await user.click(await screen.findByRole('button', { name: 'Skip the rest' }));
    expect(saveAbout).toHaveBeenCalledWith(2, {
      time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      onboarding_done: true,
    });
    await waitFor(() => expect(currentPath()).toBe('/welcome'));
  });

  it('"Skip for now" leaves answers empty and moves on', async () => {
    const user = userEvent.setup();
    start('/welcome/about/2', fresh, 2);
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(saveAbout).toHaveBeenCalledWith(2, {
      time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    await waitFor(() => expect(currentPath()).toBe('/welcome/about/3'));
    expect(screen.getByRole('heading', { name: 'Reminders' })).toBeInTheDocument();
  });

  it('there are only three screens: name, city and country, reminders', async () => {
    start('/welcome/about/3', fresh, 3);
    expect(await screen.findByText('3 of 3')).toBeInTheDocument();
    expect(screen.queryByText(/graduation year/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'First-generation student' }),
    ).not.toBeInTheDocument();
  });

  it.each(['/welcome/about/4', '/welcome/about/5'])(
    'an old %s link lands on Reminders',
    async (path) => {
      start(path, fresh, 3);
      await waitFor(() => expect(currentPath()).toBe('/welcome/about/3'));
      expect(screen.getByRole('heading', { name: 'Reminders' })).toBeInTheDocument();
    },
  );

  it('the last question saves reminders and finishes onboarding', async () => {
    const user = userEvent.setup();
    start('/welcome/about/3', fresh, 3);
    const days = await screen.findByRole('spinbutton');
    await user.clear(days);
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await user.type(days, '10');
    await user.click(screen.getByRole('switch', { name: /Email reminders/ }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(saveAbout).toHaveBeenCalledWith(3, {
      remind_days_before: 10,
      email_reminders: true,
      onboarding_done: true,
    });
    await waitFor(() => expect(currentPath()).toBe('/welcome'));
    expect(screen.getByRole('heading', { name: 'Welcome to Loom, Hiwot' })).toBeInTheDocument();
  });

  it('resumes at the furthest question after a reload', async () => {
    start('/welcome/about/3', fresh, 2);
    await waitFor(() => expect(currentPath()).toBe('/welcome/about/2'));
    expect(screen.getByText('2 of 3')).toBeInTheDocument();
  });
});

describe('Profile', () => {
  const done = { onboardingDone: true, setupStep: 4 as const, setupDone: true };

  function openProfile(path: string, profile: Profile) {
    start(path, profile);
    useUserStore.setState(done);
  }

  it('shows every answer as an editable field, with Save off until something changes', async () => {
    const user = userEvent.setup();
    openProfile('/profile', { ...demoProfile, email: 'someone@example.com' });
    expect(await screen.findByLabelText('First name')).toHaveValue('Hiwot');
    expect(screen.getByRole('combobox', { name: 'City' })).toHaveValue('Mekelle');
    // The removed questions are gone from Profile too.
    expect(screen.queryByText('WHEN YOU START COLLEGE')).not.toBeInTheDocument();
    expect(screen.queryByText('ABOUT YOU')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Need financial aid' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('switch', { name: /Warn me when one school hears a story twice/ }),
    ).toHaveAttribute('aria-checked', 'true');
    const save = screen.getByRole('button', { name: 'Save changes' });
    expect(save).toBeDisabled();
    await user.click(screen.getByRole('switch', { name: /Warn me/ }));
    expect(save).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Send a test reminder' })).toBeInTheDocument();
  });

  it('shows Reset demo only for the demo account or with ?demo=1', async () => {
    const other = { ...demoProfile, email: 'someone@example.com' };
    openProfile('/profile', other);
    await screen.findByLabelText('First name');
    expect(screen.queryByRole('button', { name: 'Reset demo' })).not.toBeInTheDocument();
  });

  it.each([
    ['/profile?demo=1', { ...demoProfile, email: 'someone@example.com' }],
    ['/profile', demoProfile],
  ])('shows Reset demo on %s', async (path, profile) => {
    openProfile(path, profile);
    expect(await screen.findByRole('button', { name: 'Reset demo' })).toBeInTheDocument();
  });
});
