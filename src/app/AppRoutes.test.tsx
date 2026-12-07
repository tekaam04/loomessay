// Written with Claude Code
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoProfile } from '@/lib/mock';
import { AppRoutes } from './AppRoutes';
import { useStudentStore } from './studentStore';
import { useUserStore, type GuardState } from './userStore';
import { seedStudentStore } from '@/test/studentFixture';

const done: GuardState = { signedIn: true, onboardingDone: true, setupStep: 4, setupDone: true };

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname + loc.search}</output>;
}
const currentPath = () => screen.getByTestId('path').textContent;

// /hello reads Supabase; tests use a fixed row instead of the network.
vi.mock('@/lib/data', () => ({
  fetchHelloRow: async () => ({
    id: 'penn-uuid',
    name: 'University of Pennsylvania',
    city: 'Philadelphia',
    state: 'PA',
    promptCount: 3,
    deadlineAt: '2027-01-06T04:59:00.000Z',
  }),
}));

function renderAt(path: string, user: GuardState) {
  // Signed-in tests act as the demo student (profile row from Google).
  useUserStore.setState({
    ...user,
    authReady: true,
    userId: user.signedIn ? demoProfile.id : null,
    profile: user.signedIn ? demoProfile : null,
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
  document.title = '';
});

describe('every route renders with its <title>', () => {
  const at = (n: 1 | 2 | 3 | 4): GuardState => ({ ...done, setupDone: false, setupStep: n });
  const fresh = { ...done, onboardingDone: false, setupDone: false, setupStep: 1 } as const;
  const cases: [string, GuardState, string][] = [
    ['/sign-in', { ...fresh, signedIn: false }, 'Sign in | Loom'],
    ['/welcome/about/1', fresh, 'Your name | Loom'],
    ['/welcome/about/3', { ...fresh, aboutStep: 3 }, 'Reminders | Loom'],
    ['/welcome', at(1), 'Welcome | Loom'],
    ['/setup/schools', at(1), 'Add schools | Loom'],
    ['/setup/main-essay', at(2), 'Main essay | Loom'],
    ['/setup/schools/finding', at(2), 'Finding your prompts | Loom'],
    ['/setup/prompt-groups', at(3), 'Prompt groups | Loom'],
    ['/setup/prompt-groups?view=school', at(3), 'Prompt groups | Loom'],
    ['/setup/stories-by-school', at(4), 'Stories by school | Loom'],
    ['/setup/stories-by-school?view=rice', at(4), 'School view: Rice | Loom'],
    ['/home', done, 'Home | Loom'],
    ['/essays', done, 'Essays | Loom'],
    ['/essays/g-community', done, 'Community essay | Loom'],
    ['/essays/g-community/school-mit', done, 'Community essay | Loom'],
    ['/essays/g-community/school-penn', done, 'Community essay | Loom'],
    ['/essays/main', done, 'Main essay | Loom'],
    ['/essays/g-community/999', done, 'Version not found | Loom'],
    ['/schools', done, 'Schools | Loom'],
    ['/schools/penn', done, 'Penn | Loom'],
    ['/schools/mit', done, 'MIT | Loom'],
    ['/stories-by-school', done, 'Stories by school | Loom'],
    ['/stories-by-school?view=penn', done, 'School view: Penn | Loom'],
    ['/settings/setup/schools', done, 'Edit setup: Schools | Loom'],
    ['/settings/setup/main-essay', done, 'Edit setup: Main essay | Loom'],
    ['/settings/setup/prompt-groups', done, 'Edit setup: Prompt groups | Loom'],
    ['/settings/setup/stories-by-school', done, 'Edit setup: Stories by school | Loom'],
    ['/settings/setup/stories-by-school?view=rice', done, 'Edit setup: School view: Rice | Loom'],
    ['/profile', done, 'Profile | Loom'],
    ['/styles', done, 'Hello styles | Loom'],
    ['/hello', done, 'Hello world | Loom'],
    ['/privacy', { ...fresh, signedIn: false }, 'Privacy policy | Loom'],
    ['/terms', { ...fresh, signedIn: false }, 'Terms of service | Loom'],
    ['/privacy', done, 'Privacy policy | Loom'],
    ['/terms', fresh, 'Terms of service | Loom'],
    ['/no-such-page', done, 'Page not found | Loom'],
    ['/setup/school-view/rice', at(4), 'Page not found | Loom'],
    ['/schools/nowhere', done, 'School not found | Loom'],
    ['/essays/g-nope', done, 'Essay not found | Loom'],
  ];

  it.each(cases)('%s', async (path, user, title) => {
    renderAt(path, user);
    await waitFor(() => expect(document.title).toBe(title));
    expect(currentPath()).toBe(path);
  });

  it('never shows a middle dot in page titles or on the page', async () => {
    for (const [path, user] of cases) {
      const view = renderAt(path, user);
      await waitFor(() => expect(document.title).toMatch(/\| Loom$/));
      expect(document.title).not.toContain('·');
      expect(document.body.textContent).not.toContain('·');
      view.unmount();
    }
  });
});

describe('guards in the app', () => {
  it('redirects a daily route to the current setup step', async () => {
    renderAt('/home', { ...done, setupDone: false, setupStep: 2 });
    await waitFor(() => expect(currentPath()).toBe('/setup/main-essay'));
  });

  const atStep3: GuardState = { ...done, setupDone: false, setupStep: 3 };
  it.each([
    ['/setup/prompt-map', '/setup/prompt-groups', atStep3],
    ['/setup/prompt-map?view=school', '/setup/prompt-groups?view=school', atStep3],
    ['/setup/prompt-map', '/settings/setup/prompt-groups', done],
    ['/settings/setup/prompt-map', '/settings/setup/prompt-groups', done],
    ['/settings/setup/prompt-map?view=school', '/settings/setup/prompt-groups?view=school', done],
  ] as const)('sends the old link %s to %s', async (path, to, user) => {
    renderAt(path, user);
    await waitFor(() => expect(currentPath()).toBe(to));
    await waitFor(() => expect(document.title).toMatch(/Prompt groups \| Loom$/));
  });

  it('sends the old Essays By school link to Schools', async () => {
    renderAt('/essays?view=school', done);
    await waitFor(() => expect(currentPath()).toBe('/schools'));
    await waitFor(() => expect(document.title).toBe('Schools | Loom'));
  });

  it.each([
    ['/essays/g-community/200', '/essays/g-community/school-mit'],
    ['/essays/g-community/limit:200', '/essays/g-community/school-mit'],
  ])('sends the old word-limit link %s to its first school, %s', async (path, to) => {
    renderAt(path, done);
    await waitFor(() => expect(currentPath()).toBe(to));
    expect(document.title).toBe('Community essay | Loom');
  });

  it('redirects /setup/* to Edit setup after setup, keeping School view', async () => {
    renderAt('/setup/stories-by-school?view=penn', done);
    await waitFor(() => expect(currentPath()).toBe('/settings/setup/stories-by-school?view=penn'));
  });
});

const STEP_LABELS = ['Schools', 'Main essay', 'Prompt groups', 'Stories by school'];

describe('sidebar modes', () => {
  it('setup mode: the 4 numbered steps and the note', async () => {
    renderAt('/setup/main-essay', { ...done, setupDone: false, setupStep: 2 });
    const nav = await screen.findByRole('navigation', { name: 'Setup' });
    expect(within(nav).getByText('SET UP LOOM')).toBeInTheDocument();
    const steps = within(nav).getAllByRole('listitem');
    expect(steps).toHaveLength(4);
    steps.forEach((li, i) => expect(li).toHaveTextContent(STEP_LABELS[i]!));
    expect(within(nav).queryByText('School view')).not.toBeInTheDocument();
    expect(within(nav).getByText('More opens after setup.')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /Schools, done/ })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /Main essay, current step/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(within(nav).queryByRole('link', { name: /Prompt groups/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument();
  });

  it('School view keeps Stories by school as the current step', async () => {
    renderAt('/setup/stories-by-school?view=rice', { ...done, setupDone: false, setupStep: 4 });
    const nav = await screen.findByRole('navigation', { name: 'Setup' });
    expect(
      within(nav).getByRole('link', { name: /Stories by school, current step/ }),
    ).toHaveAttribute('aria-current', 'step');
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
    renderAt('/settings/setup/main-essay', done);
    const nav = await screen.findByRole('navigation', { name: 'Setup' });
    expect(within(nav).getByText('EDIT SETUP')).toBeInTheDocument();
    expect(within(nav).getAllByRole('link', { name: /, done/ })).toHaveLength(3);
    expect(within(nav).getByRole('link', { name: /Prompt groups, done/ })).toHaveAttribute(
      'href',
      '/settings/setup/prompt-groups',
    );
    expect(within(nav).getByRole('link', { name: /Main essay, current step/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(within(nav).getByRole('link', { name: /Back to Home/ })).toHaveAttribute(
      'href',
      '/home',
    );
  });
});

describe('setup flow', () => {
  it('walks Welcome -> Schools -> Main essay -> Prompt groups -> Stories by school -> Home', async () => {
    const user = userEvent.setup();
    const first = renderAt('/welcome', { ...done, setupDone: false, setupStep: 1 });
    expect(await screen.findByText('Group your prompts')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Start with my schools' }));
    expect(currentPath()).toBe('/setup/schools');
    await user.click(screen.getByRole('button', { name: 'Continue to main essay' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/main-essay'));
    await user.click(screen.getByRole('button', { name: 'Find my prompts' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/schools/finding'));

    // Skip the finding animation: jump to step 3 the way the finding page does.
    first.unmount();
    useUserStore.getState().reachSetupStep(3);
    renderAt('/setup/prompt-groups', useUserStore.getState());
    await user.click(screen.getByRole('button', { name: 'Continue to stories' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/stories-by-school'));
    // School view is still there from the View as chips, but nobody is sent to it.
    await user.click(screen.getByRole('button', { name: 'Columbia' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/stories-by-school?view=columbia'));
    expect(screen.getByRole('heading', { name: 'Columbia reads 6 essays' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'All' }));

    // The demo grid still has open items (Why us? has no story), so a dialog asks first.
    expect(screen.getByText(/essays? needs? a story/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Finish setup' }));
    const dialog = await screen.findByRole('dialog', { name: 'Finish setup?' });
    expect(within(dialog).getByText(/still needs? a story\./)).toBeInTheDocument();
    expect(
      within(dialog).getByText('You can fix these later in Stories by school.'),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Keep going' }));
    expect(currentPath()).toBe('/setup/stories-by-school');
    expect(useUserStore.getState().setupDone).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Finish setup' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Finish setup' }),
    );
    await waitFor(() => expect(currentPath()).toBe('/home'));
    expect(useUserStore.getState().setupDone).toBe(true);
  });

  it('Finish setup stays off until a story is on the grid', async () => {
    renderAt('/setup/stories-by-school', { ...done, setupDone: false, setupStep: 4 });
    useStudentStore.setState({ mainEssay: null, groupStory: {}, overrides: [] });
    const button = await screen.findByRole('button', { name: 'Finish setup' });
    await waitFor(() => expect(button).toBeDisabled());
    expect(screen.getByText('Place a story to finish')).toBeInTheDocument();
    useStudentStore.setState({
      mainEssay: { commonAppPrompt: 5, wordLimit: 650, storyId: 's-radio' },
    });
    await waitFor(() => expect(button).toBeEnabled());
    expect(screen.queryByText('Place a story to finish')).not.toBeInTheDocument();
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

describe('Main essay step', () => {
  it('counts schools, shows MIT as own application and toggles a school out', async () => {
    const user = userEvent.setup();
    renderAt('/setup/main-essay', { ...done, setupDone: false, setupStep: 2 });
    expect(await screen.findByText('16 of 17 schools')).toBeInTheDocument();
    expect(screen.getByText('Counts for 16 schools')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bates' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('own application')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /MIT/ })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveDisplayValue(
      'Prompt 5: An accomplishment or realization that sparked personal growth',
    );

    await user.click(screen.getByRole('button', { name: 'Penn' }));
    expect(screen.getByText('15 of 17 schools')).toBeInTheDocument();
    expect(screen.getByText('Counts for 15 schools')).toBeInTheDocument();
  });

  it('keeps Save story disabled until at least one tag is on', async () => {
    const user = userEvent.setup();
    renderAt('/setup/main-essay', { ...done, setupDone: false, setupStep: 2 });
    const save = await screen.findByRole('button', { name: 'Save story' });
    expect(save).toBeDisabled(); // nothing changed since it was saved
    await user.click(screen.getByRole('button', { name: 'Curiosity' }));
    expect(save).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Resilience' }));
    expect(save).toBeDisabled(); // no tag left
    await user.click(screen.getByRole('button', { name: 'Family' }));
    expect(save).toBeEnabled();
  });
});

describe('Hello world', () => {
  it('shows Hello World and one row from Supabase', async () => {
    renderAt('/hello', done);
    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument();
    const row = await screen.findByTestId('hello-row');
    expect(within(row).getByText('University of Pennsylvania')).toBeInTheDocument();
  });
});

describe('scrolling', () => {
  it('keeps the sidebar sr-only text inside <main> and its own row, so the window never scrolls', async () => {
    renderAt('/setup/prompt-groups', { ...done, setupDone: false, setupStep: 3 });
    // Absolutely positioned sr-only spans need a positioned ancestor inside the
    // scrolling area, or they escape and make the window scroll past the page.
    expect(await screen.findByRole('main')).toHaveClass('relative', 'overflow-y-auto');
    for (const text of screen.getAllByText(/^, (done|current step|not started)$/)) {
      expect(text.parentElement).toHaveClass('relative');
    }
  });
});
