// Written with Claude Code
// Daily pages on the demo student: the essay group pop-up, Home and a school page.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { demoProfile } from '@/lib/mock';
import { seedStudentStore } from '@/test/studentFixture';

vi.mock('@/lib/supabase', () => {
  const chain = (): Record<string, unknown> => {
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok),
    };
    for (const m of [
      'select',
      'in',
      'order',
      'maybeSingle',
      'single',
      'eq',
      'delete',
      'insert',
      'upsert',
    ])
      c[m] = () => c;
    return c;
  };
  return { supabase: { from: chain }, accessToken: async () => null };
});
vi.mock('@/lib/data', () => ({ fetchHelloRow: async () => null }));

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname + loc.search}</output>;
}
const path = () => screen.getByTestId('path').textContent;

function start(at: string) {
  useUserStore.setState({
    authReady: true,
    signedIn: true,
    userId: demoProfile.id,
    profile: demoProfile,
    onboardingDone: true,
    aboutStep: 5,
    setupStep: 4,
    setupDone: true,
  });
  seedStudentStore();
  return render(
    <MemoryRouter initialEntries={[at]}>
      <AppRoutes />
      <PathSpy />
    </MemoryRouter>,
  );
}

describe('Essays', () => {
  it('lists the main essay first, then the groups', () => {
    start('/essays');
    const cards = screen.getAllByRole('article');
    expect(cards[0]).toHaveAccessibleName('Main essay');
    expect(cards.map((c) => c.getAttribute('aria-label'))).toContain('Community');
  });

  it('opens a group pop-up with every essay, kept in the URL', async () => {
    start('/essays');
    await userEvent.click(screen.getByRole('button', { name: 'Community' }));
    expect(path()).toBe('/essays?group=g-community');
    const dialog = screen.getByRole('dialog', { name: 'Community essay' });
    const rows = within(dialog).getAllByRole('listitem');
    // A prompt in 2 groups counts in its first group only.
    const { placements, prompts, list } = useStudentStore.getState();
    const onList = new Set(list.map((x) => x.schoolId));
    const expected = placements.filter(
      (p) =>
        p.groupId === 'g-community' &&
        onList.has(prompts.find((x) => x.id === p.promptId)!.schoolId),
    );
    expect(rows).toHaveLength(expected.length);
    // Penn tells its own story, so its Edit opens the own-story draft.
    const penn = rows.find((r) => r.getAttribute('aria-label')?.startsWith('Penn'))!;
    expect(within(penn).getByText('Own story')).toBeInTheDocument();
    await userEvent.click(within(penn).getByRole('link', { name: 'Edit' }));
    expect(path()).toBe('/essays/g-community/school-penn');
  });

  it('reopens the pop-up from the URL and closes it with Esc', async () => {
    start('/essays?group=g-community');
    expect(screen.getByRole('dialog', { name: 'Community essay' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(path()).toBe('/essays'));
  });

  it('shows who reads the main essay and who does not', () => {
    start('/essays?group=main');
    const dialog = screen.getByRole('dialog', { name: 'Main essay' });
    expect(within(dialog).getByText('Not reading it')).toBeInTheDocument();
    expect(within(dialog).getByText('(own application)')).toBeInTheDocument();
    expect(within(dialog).getByText('(taken out)')).toBeInTheDocument();
  });

  it('has one view, with no By school toggle', () => {
    start('/essays');
    expect(screen.queryByRole('radio', { name: 'By school' })).toBeNull();
    expect(screen.queryByRole('radiogroup', { name: 'Show essays' })).toBeNull();
  });

  it('sends an old By school link to Schools', () => {
    start('/essays?view=school');
    expect(path()).toBe('/schools');
    expect(screen.getByRole('heading', { name: 'Schools', level: 1 })).toBeInTheDocument();
  });
});

describe('Home', () => {
  it('Start writing opens the suggested essay in the editor', async () => {
    start('/home');
    const card = screen.getByRole('region', { name: 'Write this first' });
    const title = within(card).getByRole('heading').textContent!;
    await userEvent.click(within(card).getByRole('button', { name: /writing/ }));
    expect(path()).toMatch(/^\/essays\/g-/);
    expect(
      screen.getByRole('heading', { name: new RegExp(title.replace('?', '\\?')) }),
    ).toBeInTheDocument();
  });

  it('shows the next deadline and every application', () => {
    start('/home');
    expect(screen.getByRole('region', { name: 'Next deadline' })).toHaveTextContent(
      /left|Due today/,
    );
    const n = useStudentStore.getState().list.length;
    expect(screen.getByRole('button', { name: `See all ${n} schools` })).toBeInTheDocument();
  });
});

describe('School page', () => {
  it('opens a real page for every school on the list', () => {
    seedStudentStore();
    const ids = useStudentStore.getState().list.map((x) => x.schoolId);
    expect(ids.length).toBeGreaterThan(10);
    for (const id of ids) {
      const { unmount } = start(`/schools/${id}`);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/^What .+ sees$/);
      unmount();
    }
  });

  it('says when a school is not on the list', () => {
    start('/schools/nope');
    expect(screen.getByText("That school isn't on your list.")).toBeInTheDocument();
  });
});
