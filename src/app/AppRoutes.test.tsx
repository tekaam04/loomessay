// Written with Claude Code
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from './AppRoutes';
import { useUserStore, type MockUserState } from './userStore';

const done: MockUserState = { signedIn: true, onboardingDone: true, setupStep: 4, setupDone: true };

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname + loc.search}</output>;
}
const currentPath = () => screen.getByTestId('path').textContent;

function renderAt(path: string, user: MockUserState) {
  useUserStore.setState(user);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <PathSpy />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  document.title = '';
});

describe('every route renders with its <title>', () => {
  const cases: [string, MockUserState, string][] = [
    [
      '/sign-in',
      { ...done, signedIn: false, onboardingDone: false, setupDone: false, setupStep: 1 },
      'Sign in · Loom',
    ],
    [
      '/welcome/about/1',
      { ...done, onboardingDone: false, setupDone: false, setupStep: 1 },
      'Your name · Loom',
    ],
    [
      '/welcome/about/5',
      { ...done, onboardingDone: false, setupDone: false, setupStep: 1 },
      'Reminders · Loom',
    ],
    ['/welcome', { ...done, setupDone: false, setupStep: 1 }, 'Welcome · Loom'],
    ['/setup/schools', { ...done, setupDone: false, setupStep: 1 }, 'Add schools · Loom'],
    [
      '/setup/schools/finding',
      { ...done, setupDone: false, setupStep: 1 },
      'Finding your prompts · Loom',
    ],
    ['/setup/prompt-map', { ...done, setupDone: false, setupStep: 2 }, 'Prompt map · Loom'],
    [
      '/setup/stories-by-school',
      { ...done, setupDone: false, setupStep: 3 },
      'Stories by school · Loom',
    ],
    [
      '/setup/school-view/rice',
      { ...done, setupDone: false, setupStep: 4 },
      'Rice · School view · Loom',
    ],
    ['/home', done, 'Home · Loom'],
    ['/essays', done, 'Essays · Loom'],
    ['/essays?view=school', done, 'Essays · Loom'],
    ['/essays/g-community', done, 'Community · Loom'],
    ['/essays/g-community/limit:200', done, 'Community · Loom'],
    ['/essays/g-community/school:penn', done, 'Community · Loom'],
    ['/schools', done, 'Schools · Loom'],
    ['/schools/penn', done, 'Penn · Loom'],
    ['/stories-by-school', done, 'Stories by school · Loom'],
    ['/settings/setup/schools', done, 'Edit setup: Schools · Loom'],
    ['/settings/setup/prompt-map', done, 'Edit setup: Prompt map · Loom'],
    ['/settings/setup/stories-by-school', done, 'Edit setup: Stories by school · Loom'],
    ['/settings/setup/school-view/rice', done, 'Edit setup: School view · Loom'],
    ['/profile', done, 'Profile · Loom'],
    ['/styles', done, 'Hello styles · Loom'],
    ['/hello', done, 'Hello world · Loom'],
    ['/no-such-page', done, 'Page not found · Loom'],
    ['/schools/nowhere', done, 'School not found · Loom'],
    ['/essays/g-nope', done, 'Essay not found · Loom'],
  ];

  it.each(cases)('%s', async (path, user, title) => {
    renderAt(path, user);
    await waitFor(() => expect(document.title).toBe(title));
    expect(currentPath()).toBe(path);
  });
});

describe('guards in the app', () => {
  it('redirects a daily route to the current setup step', async () => {
    renderAt('/home', { ...done, setupDone: false, setupStep: 2 });
    await waitFor(() => expect(currentPath()).toBe('/setup/prompt-map'));
  });

  it('redirects /setup/* to Edit setup after setup', async () => {
    renderAt('/setup/prompt-map?view=school', done);
    await waitFor(() => expect(currentPath()).toBe('/settings/setup/prompt-map?view=school'));
  });
});

describe('sidebar modes', () => {
  it('setup mode: 4 numbered steps and the note', async () => {
    renderAt('/setup/prompt-map', { ...done, setupDone: false, setupStep: 2 });
    const nav = await screen.findByRole('navigation', { name: 'Setup' });
    expect(within(nav).getByText('SET UP LOOM')).toBeInTheDocument();
    for (const label of ['Schools', 'Prompt map', 'Stories by school', 'School view']) {
      expect(within(nav).getByText(label)).toBeInTheDocument();
    }
    expect(within(nav).getByText('More opens after setup.')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /Schools, done/ })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /Prompt map, current step/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(within(nav).queryByRole('link', { name: /Stories by school/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument();
  });

  it('daily mode: main tabs and Edit setup', async () => {
    renderAt('/home', done);
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    for (const label of ['Home', 'Essays', 'Schools', 'Stories by school']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Edit setup' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Hiwot Berhe/ })).toHaveAttribute('href', '/profile');
  });

  it('edit setup mode: other steps checked, the open one numbered, Back to Home', async () => {
    renderAt('/settings/setup/stories-by-school', done);
    const nav = await screen.findByRole('navigation', { name: 'Setup' });
    expect(within(nav).getByText('EDIT SETUP')).toBeInTheDocument();
    expect(within(nav).getAllByRole('link', { name: /, done/ })).toHaveLength(3);
    expect(
      within(nav).getByRole('link', { name: /Stories by school, current step/ }),
    ).toHaveAttribute('aria-current', 'step');
    expect(within(nav).getByRole('link', { name: /Back to Home/ })).toHaveAttribute(
      'href',
      '/home',
    );
  });
});

describe('setup flow', () => {
  it('walks Welcome -> step 4 -> Home with the mock store', async () => {
    const user = userEvent.setup();
    const first = renderAt('/welcome', { ...done, setupDone: false, setupStep: 1 });
    await user.click(await screen.findByRole('button', { name: 'Start with my schools' }));
    expect(currentPath()).toBe('/setup/schools');

    // Skip the finding animation: jump to step 2 the way the finding page does.
    first.unmount();
    useUserStore.getState().reachSetupStep(2);
    renderAt('/setup/prompt-map', useUserStore.getState());
    await user.click(screen.getByRole('button', { name: 'Continue to stories' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/stories-by-school'));
    await user.click(screen.getByRole('button', { name: 'See it as a school' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/school-view/rice'));
    await user.click(screen.getByRole('button', { name: 'Finish setup' }));
    await waitFor(() => expect(currentPath()).toBe('/home'));
    expect(useUserStore.getState().setupDone).toBe(true);
  });

  it('Continue stays disabled on screen 1 until both names are filled', async () => {
    const user = userEvent.setup();
    renderAt('/welcome/about/1', {
      ...done,
      onboardingDone: false,
      setupDone: false,
      setupStep: 1,
    });
    const cont = await screen.findByRole('button', { name: 'Continue' });
    expect(cont).toBeEnabled();
    await user.clear(screen.getByLabelText('Last name'));
    expect(cont).toBeDisabled();
  });
});

describe('Hello world', () => {
  it('shows Hello World and one row from the mock', async () => {
    renderAt('/hello', done);
    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument();
    const row = await screen.findByTestId('hello-row');
    expect(within(row).getByText('Columbia University')).toBeInTheDocument();
  });
});
