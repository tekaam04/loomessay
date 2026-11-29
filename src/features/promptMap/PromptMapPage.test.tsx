// Written with Claude Code
// Prompt groups page: the ⋮ menu moves cards (with Undo), Pre-sort fills the
// boxes, Continue asks first while prompts are open, "+ Add MIT's own essay" puts a new
// MIT card in Not grouped, and a student with no groups gets the six boxes.
// Every change is written to the Supabase stand-in. (Dragging is checked in the
// browser; jsdom has no layout for dnd-kit.)
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { ToastViewport } from '@/components';
import { demoProfile } from '@/lib/mock';
import { seedStudentStore } from '@/test/studentFixture';

const writes: { table: string; op: string; arg: unknown }[] = [];
let nextId = 0;
vi.mock('@/lib/supabase', () => {
  const chain = (table: string): Record<string, unknown> => {
    let data: unknown = [];
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) => Promise.resolve({ data, error: null }).then(ok),
    };
    for (const m of ['select', 'eq', 'in', 'order', 'maybeSingle']) c[m] = () => c;
    c.single = () => {
      if (Array.isArray(data)) data = data[0] ?? null;
      return c;
    };
    for (const op of ['insert', 'upsert', 'update', 'delete'])
      c[op] = (arg: unknown) => {
        writes.push({ table, op, arg });
        if (op === 'insert') {
          const rows = (Array.isArray(arg) ? arg : [arg]) as Record<string, unknown>[];
          data = rows.map((r) => ({ id: `${table}-${++nextId}`, ...r }));
        }
        return c;
      };
    return c;
  };
  return { supabase: { from: chain }, accessToken: async () => null };
});
vi.mock('@/lib/data', () => ({ fetchHelloRow: async () => null }));

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname}</output>;
}
const currentPath = () => screen.getByTestId('path').textContent;

function start(path = '/setup/prompt-groups', { fresh = false } = {}) {
  writes.length = 0;
  useUserStore.setState({
    authReady: true,
    signedIn: true,
    userId: demoProfile.id,
    profile: { ...demoProfile, tipsDismissed: [] },
    onboardingDone: true,
    aboutStep: 5,
    setupStep: 3,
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

const placementOf = (id: string) =>
  useStudentStore.getState().placements.find((p) => p.promptId === id)!;
const setPlacement = (id: string, groupId: string | null, secondGroupId: string | null = null) =>
  useStudentStore.setState({
    placements: useStudentStore
      .getState()
      .placements.map((p) => (p.promptId === id ? { ...p, groupId, secondGroupId } : p)),
  });
const continueButton = () => screen.getByRole('button', { name: 'Continue to stories' });
const tray = () => screen.getByRole('region', { name: /^Not grouped/ });

beforeEach(() => {
  nextId = 0;
});

describe('Prompt groups', () => {
  it('moves a card with the ⋮ menu, saves it and offers Undo', async () => {
    const user = userEvent.setup();
    start();
    setPlacement('rice-1', null);
    const card = await within(tray()).findByRole('button', { name: /^Rice, 150 words/ });
    await user.click(within(card).getByRole('button', { name: 'Move Rice prompt' }));
    const menu = screen.getByRole('menu', { name: 'Move to' });
    expect(within(menu).getByText('MOVE TO')).toBeInTheDocument();
    await user.click(within(menu).getByRole('menuitemcheckbox', { name: 'Community' }));

    expect(placementOf('rice-1').groupId).toBe('g-community');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(writes).toContainEqual(
      expect.objectContaining({
        table: 'prompt_placements',
        op: 'upsert',
        arg: [expect.objectContaining({ prompt_id: 'rice-1', group_id: 'g-community' })],
      }),
    );
    expect(screen.getByText('Rice prompt moved to Community.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(placementOf('rice-1').groupId).toBeNull();
  });

  it('opens the ⋮ menu with Enter, checks the current group, and Esc closes it', async () => {
    const user = userEvent.setup();
    start();
    setPlacement('rice-1', null);
    const card = await within(tray()).findByRole('button', { name: /^Rice, 150 words/ });
    card.focus();
    await user.keyboard('{Enter}');
    const menu = screen.getByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'Take out of group' })).toBeDisabled();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(card).toHaveFocus();
  });

  it('Pre-sort for me fills the boxes from Not grouped', async () => {
    const user = userEvent.setup();
    start();
    useStudentStore.setState({
      placements: useStudentStore
        .getState()
        .placements.map((p) => ({ ...p, groupId: null, secondGroupId: null })),
    });
    const before = useStudentStore.getState().placements.length;
    expect(await screen.findByText('Group a prompt to continue')).toBeInTheDocument();
    expect(continueButton()).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Pre-sort for me' }));
    expect(continueButton()).toBeEnabled();
    const left = useStudentStore.getState().placements.filter((p) => !p.groupId).length;
    expect(left).toBeLessThan(before / 5);
    expect(writes.some((w) => w.table === 'prompt_placements' && w.op === 'upsert')).toBe(true);
  });

  it('a card in 2 groups keeps its tag; moving it fully into one box clears the second', async () => {
    const user = userEvent.setup();
    start();
    setPlacement('penn-1', 'g-why', 'g-community');
    expect(await screen.findByText(/, 1 in 2 groups$/)).toBeInTheDocument();
    expect(screen.getAllByText('In 2 groups')).toHaveLength(2);

    const [card] = screen.getAllByRole('button', { name: /^Penn, .*\(in 2 groups\)/ });
    await user.click(within(card!).getByRole('button', { name: 'Move Penn prompt' }));
    const menu = screen.getByRole('menu');
    expect(within(menu).getByRole('menuitemcheckbox', { name: 'Why us?' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await user.click(within(menu).getByRole('menuitemcheckbox', { name: 'Community' }));
    expect(placementOf('penn-1')).toMatchObject({ groupId: 'g-community', secondGroupId: null });
    expect(screen.getByText(/^\d+ prompts → \d+ essays$/)).toBeInTheDocument();
  });

  it('continues with prompts still open after the dialog; Keep going stays on the map', async () => {
    const user = userEvent.setup();
    start();
    const st = useStudentStore.getState();
    const onList = new Set(st.list.map((l) => l.schoolId));
    const ids = st.prompts.filter((p) => onList.has(p.schoolId)).map((p) => p.id);
    for (const id of ids.slice(0, 5)) setPlacement(id, null);
    setPlacement(ids[5]!, 'g-why', 'g-community');
    expect(await screen.findByText(/, 5 not grouped, 1 in 2 groups$/)).toBeInTheDocument();
    expect(continueButton()).toBeEnabled();

    await user.click(continueButton());
    let dialog = screen.getByRole('dialog', { name: 'Continue to stories?' });
    expect(within(dialog).getByText("5 prompts aren't in a group yet.")).toBeInTheDocument();
    expect(within(dialog).getByText('1 prompt is in 2 groups.')).toBeInTheDocument();
    expect(within(dialog).getByText('You can fix these later in Edit setup.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Keep going' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(currentPath()).toBe('/setup/prompt-groups');

    await user.click(continueButton());
    dialog = screen.getByRole('dialog', { name: 'Continue to stories?' });
    await user.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(currentPath()).toBe('/setup/stories-by-school');
    expect(useUserStore.getState().setupStep).toBe(4);
  });

  it('continues at once when nothing is open', async () => {
    const user = userEvent.setup();
    start();
    await user.click(await screen.findByRole('button', { name: 'Continue to stories' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(currentPath()).toBe('/setup/stories-by-school');
  });

  it('"+ Add MIT\'s own essay" in By school puts a new MIT card in Not grouped', async () => {
    const user = userEvent.setup();
    start('/setup/prompt-groups?view=school');
    const more = await screen.findByRole('button', { name: /more schools/ });
    await user.click(more);
    const mit = screen.getByRole('region', { name: 'MIT' });
    await user.click(within(mit).getByRole('button', { name: '+ Add MIT’s own essay' }));
    const panel = screen.getByRole('dialog', { name: 'MIT’s own essay' });
    await user.type(within(panel).getByLabelText('Prompt'), 'Tell us about something you built.');
    await user.click(within(panel).getByRole('button', { name: 'Add essay' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes).toContainEqual(
      expect.objectContaining({
        table: 'school_prompts',
        op: 'insert',
        arg: expect.objectContaining({
          school_id: 'mit',
          added_by: demoProfile.id,
          word_limit: 250,
        }),
      }),
    );
    const added = useStudentStore.getState().prompts.find((p) => p.addedBy === demoProfile.id)!;
    expect(placementOf(added.id)).toMatchObject({ groupId: null, secondGroupId: null });

    await user.click(screen.getByRole('radio', { name: 'By essay' }));
    expect(
      within(tray()).getByRole('button', {
        name: /^MIT, 250 words: Tell us about something you built/,
      }),
    ).toBeInTheDocument();
  });

  it('shows the fixed Main essay box with the schools not reading it', async () => {
    start();
    const box = await screen.findByRole('region', { name: 'Main essay (fixed)' });
    expect(within(box).getByText('MIT (own application)')).toBeInTheDocument();
    expect(within(box).getByText('Bates (taken out)')).toBeInTheDocument();
  });

  it('creates the six group boxes for a student who has none', async () => {
    start('/setup/prompt-groups', { fresh: true });
    await waitFor(() => expect(useStudentStore.getState().groups).toHaveLength(6));
    expect(writes).toContainEqual(expect.objectContaining({ table: 'essay_groups', op: 'insert' }));
    expect(screen.getAllByText('Drop prompts here')).toHaveLength(6);
  });
});
