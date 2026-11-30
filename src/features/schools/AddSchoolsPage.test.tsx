// Written with Claude Code
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { ToastViewport } from '@/components';
import { demoProfile } from '@/lib/mock';
import { seedStudentStore } from '@/test/studentFixture';
import { formatDeadlineDate } from '@/lib/timezone';

// Every Supabase write succeeds; reads used by Finding return the mock prompts.
const writes: { table: string; op: string; arg: unknown }[] = [];
vi.mock('@/lib/supabase', async () => {
  const { schoolPrompts } = await import('@/lib/mock');
  const chain = (table: string): Record<string, unknown> => {
    const result =
      table === 'school_prompts'
        ? { data: schoolPrompts.map((p) => ({ id: p.id, school_id: p.schoolId })), error: null }
        : { data: [], error: null };
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) => Promise.resolve(result).then(ok),
    };
    for (const m of ['select', 'eq', 'in', 'order', 'maybeSingle', 'single']) c[m] = () => c;
    for (const op of ['insert', 'upsert', 'update', 'delete'])
      c[op] = (arg: unknown) => {
        writes.push({ table, op, arg });
        return c;
      };
    return c;
  };
  return { supabase: { from: chain }, accessToken: async () => null };
});
vi.mock('@/lib/data', () => ({ fetchHelloRow: async () => null }));

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname + loc.search}</output>;
}
const currentPath = () => screen.getByTestId('path').textContent;

function start(path: string, { fresh = true, step = 1 as 1 | 2 } = {}) {
  writes.length = 0;
  useUserStore.setState({
    authReady: true,
    signedIn: true,
    userId: demoProfile.id,
    profile: demoProfile,
    onboardingDone: true,
    aboutStep: 5,
    setupStep: step,
    setupDone: false,
  });
  seedStudentStore({ fresh });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <ToastViewport />
      <PathSpy />
    </MemoryRouter>,
  );
}

const SEVENTEEN = [
  'Duke',
  'Rice',
  'Emory',
  'Brown',
  'Yale',
  'MIT',
  'Cornell',
  'Northwestern',
  'Tufts',
  'Columbia',
  'Stanford',
  'Dartmouth',
  'Vanderbilt',
  'Johns Hopkins',
  'UChicago',
  'Notre Dame',
  'Bates',
];

describe('Add schools', () => {
  it('starts empty with Continue off', async () => {
    start('/setup/schools');
    expect(await screen.findByText('No schools yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue to main essay' })).toBeDisabled();
  });

  it('typing "Penn" finds the University of Pennsylvania first; Enter adds it', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    const box = await screen.findByRole('combobox', { name: 'Search schools' });
    await user.type(box, 'Penn');
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveTextContent('University of Pennsylvania');
    expect(options[0]).toHaveTextContent('Philadelphia, PA. 3 prompts, due Jan 6');
    await user.keyboard('{Enter}');
    expect(box).toHaveValue('');
    const list = screen.getByRole('list', { name: 'Your schools' });
    expect(within(list).getByText('Penn')).toBeInTheDocument();
    expect(screen.getByText('1 school, 3 prompts found')).toBeInTheDocument();
    expect(useStudentStore.getState().list).toEqual([
      { schoolId: 'penn', inMainEssay: true, noSupplement: false },
    ]);
    expect(writes).toContainEqual({
      table: 'student_schools',
      op: 'upsert',
      arg: [{ user_id: demoProfile.id, school_id: 'penn' }],
    });
    expect(screen.getByRole('button', { name: 'Continue to main essay' })).toBeEnabled();
  });

  it('arrow keys move through the results', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.type(await screen.findByRole('combobox', { name: 'Search schools' }), 'Uni');
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowUp}');
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('pasting 17 names adds them and reports the names it did not recognize', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.click(await screen.findByRole('button', { name: 'Paste a list instead' }));
    const dialog = screen.getByRole('dialog', { name: 'Paste your school list' });
    expect(within(dialog).getByRole('textbox')).toHaveFocus();
    expect(within(dialog).getByRole('button', { name: 'Add schools' })).toBeDisabled();
    await user.type(
      within(dialog).getByRole('textbox'),
      [...SEVENTEEN, 'Hogwarts School'].join('{Enter}'),
    );
    expect(within(dialog).getByText('17 schools recognized')).toBeInTheDocument();
    expect(within(dialog).getByText('Not recognized (1):')).toBeInTheDocument();
    expect(within(dialog).getByText('Hogwarts School')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Add 17 schools' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('17 schools added')).toBeInTheDocument();
    expect(useStudentStore.getState().list).toHaveLength(17);
    // Sorted by deadline: Bates (Jan 15) is last.
    const rows = within(screen.getByRole('list', { name: 'Your schools' })).getAllByRole(
      'listitem',
    );
    expect(rows[rows.length - 1]).toHaveTextContent('Bates');
  });

  it('Remove takes a school off, and Undo puts it back', async () => {
    const user = userEvent.setup();
    start('/setup/schools', { fresh: false });
    await user.click(await screen.findByRole('button', { name: 'Remove Bates' }));
    expect(useStudentStore.getState().list.some((s) => s.schoolId === 'bates')).toBe(false);
    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    expect(useStudentStore.getState().list.find((s) => s.schoolId === 'bates')).toEqual({
      schoolId: 'bates',
      inMainEssay: false,
      noSupplement: false,
    });
  });

  it('asks first when the school has drafts; adding it back restores its groups and drafts', async () => {
    const user = userEvent.setup();
    start('/setup/schools', { fresh: false });
    const before = useStudentStore.getState();
    const pennPrompts = new Set(
      before.prompts.filter((p) => p.schoolId === 'penn').map((p) => p.id),
    );
    const pennPlacements = before.placements.filter((pl) => pennPrompts.has(pl.promptId));
    const pennDrafts = before.drafts.filter((d) => d.versionKey === 'school:penn');
    expect(pennPlacements.some((pl) => pl.groupId)).toBe(true);
    expect(pennDrafts.length).toBeGreaterThan(0);

    // Cancel keeps it.
    await user.click(await screen.findByRole('button', { name: 'Remove Penn' }));
    let dialog = screen.getByRole('dialog', { name: 'Remove Penn?' });
    expect(dialog).toHaveTextContent(/Penn has \d+ drafts?\. They stay saved/);
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(useStudentStore.getState().list.some((s) => s.schoolId === 'penn')).toBe(true);

    // Remove takes it off the list; nothing is deleted.
    await user.click(screen.getByRole('button', { name: 'Remove Penn' }));
    dialog = screen.getByRole('dialog', { name: 'Remove Penn?' });
    await user.click(within(dialog).getByRole('button', { name: 'Remove' }));
    let state = useStudentStore.getState();
    expect(state.list.some((s) => s.schoolId === 'penn')).toBe(false);
    expect(state.placements.some((pl) => pennPrompts.has(pl.promptId))).toBe(false);
    expect(state.drafts.filter((d) => d.versionKey === 'school:penn')).toEqual(pennDrafts);
    expect(writes.some((w) => w.op === 'delete' && w.table !== 'student_schools')).toBe(false);
    expect(await screen.findByRole('button', { name: 'Undo' })).toBeInTheDocument();

    // Adding it back later (from search) puts its prompts back in the same groups.
    await user.type(screen.getByRole('combobox', { name: 'Search schools' }), 'Penn');
    await user.keyboard('{Enter}');
    state = useStudentStore.getState();
    expect(state.placements.filter((pl) => pennPrompts.has(pl.promptId))).toEqual(pennPlacements);
    expect(state.drafts.filter((d) => d.versionKey === 'school:penn')).toEqual(pennDrafts);
  });

  it('a school without drafts is removed at once', async () => {
    const user = userEvent.setup();
    start('/setup/schools', { fresh: false });
    await user.click(await screen.findByRole('button', { name: 'Remove Bates' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByText('Bates removed.')).toBeInTheDocument();
  });
});

describe('Finding your prompts', () => {
  it('copies the prompts into prompt_placements and opens Prompt groups within 3 seconds', async () => {
    start('/setup/schools/finding', { fresh: false, step: 2 });
    expect(await screen.findByText('Pulled 70 prompts from 18 schools')).toBeInTheDocument();
    const t0 = Date.now();
    await waitFor(() => expect(currentPath()).toBe('/setup/prompt-groups'), { timeout: 3000 });
    expect(Date.now() - t0).toBeLessThan(3000);
    const insert = writes.find((w) => w.table === 'prompt_placements' && w.op === 'upsert');
    expect((insert?.arg as unknown[]).length).toBe(70);
    expect(useUserStore.getState().setupStep).toBe(3);
  });

  it('a round dropdown offers only the rounds a school has, and Early Decision moves its deadline', async () => {
    const user = userEvent.setup();
    start('/setup/schools', { fresh: false });
    const ed = '2026-11-02T04:59:00.000Z';
    useStudentStore.setState((st) => ({
      catalog: st.catalog.map((c) => (c.id === 'penn' ? { ...c, deadlines: { ed1: ed } } : c)),
    }));
    const round = await screen.findByRole('combobox', { name: 'Round for Penn' });
    expect(
      within(round)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Early Decision I', 'Regular']);
    expect(round).toHaveValue('rd');
    await user.selectOptions(round, 'ed1');
    const row = round.closest('li')!;
    expect(row).toHaveTextContent(`Due ${formatDeadlineDate(ed, demoProfile.timeZone)}`);
    expect(useStudentStore.getState().list.find((x) => x.schoolId === 'penn')).toMatchObject({
      round: 'ed1',
      customDeadlineAt: null,
    });
    expect(writes).toContainEqual({
      table: 'student_schools',
      op: 'update',
      arg: { round: 'ed1', custom_deadline_at: null },
    });
    // Penn is now the first school on the list (sorted by the chosen round).
    const list = screen.getByRole('list', { name: 'Your schools' });
    expect(within(list).getAllByRole('listitem')[0]).toHaveTextContent('Penn');
  });

  it('a round with no date lets the student type one (11:59 pm Eastern)', async () => {
    const user = userEvent.setup();
    start('/setup/schools', { fresh: false });
    useStudentStore.setState((st) => ({
      catalog: st.catalog.map((c) => (c.id === 'bates' ? { ...c, deadlineAt: null } : c)),
    }));
    const date = await screen.findByLabelText('Regular deadline for Bates');
    await user.type(date, '2027-03-01');
    expect(useStudentStore.getState().list.find((x) => x.schoolId === 'bates')).toMatchObject({
      customDeadlineAt: '2027-03-02T04:59:00.000Z',
    });
  });
});
