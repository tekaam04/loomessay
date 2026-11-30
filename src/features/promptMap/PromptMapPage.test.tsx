// Written with Claude Code
// Prompt groups page: the ⋮ menu moves cards (with Undo), Pre-sort fills the
// boxes, Continue asks first while prompts are open, "+ Add MIT's own essay" puts a new
// MIT card in Not grouped, and a student with no groups gets the six boxes.
// Every change is written to the Supabase stand-in. (Dragging is checked in the
// browser; jsdom has no layout for dnd-kit.)
import { act, render, screen, waitFor, within } from '@testing-library/react';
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

/** The page's own header: the title and the controls beside it. */
const pageHeader = () => screen.getByRole('heading', { level: 1 }).closest('header') as HTMLElement;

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
    const st = useStudentStore.getState();
    const onList = new Set(st.list.map((l) => l.schoolId));
    const listed = new Set(st.prompts.filter((p) => onList.has(p.schoolId)).map((p) => p.id));
    const before = listed.size;
    expect(await screen.findByText('Group a prompt to continue')).toBeInTheDocument();
    expect(continueButton()).toBeDisabled();
    await user.click(within(pageHeader()).getByRole('button', { name: 'Pre-sort for me' }));
    expect(continueButton()).toBeEnabled();
    const left = useStudentStore
      .getState()
      .placements.filter((p) => listed.has(p.promptId) && !p.groupId).length;
    expect(left).toBeLessThan(before / 5);
    expect(writes.some((w) => w.table === 'prompt_placements' && w.op === 'upsert')).toBe(true);
  });

  it('Pre-sort is one undoable step: the toast and "Undo pre-sort" put every card back', async () => {
    const user = userEvent.setup();
    start();
    // Some prompts already grouped by hand, the rest not grouped.
    const handPlaced = useStudentStore.getState().placements.slice(0, 2);
    useStudentStore.setState({
      placements: useStudentStore
        .getState()
        .placements.map((p) =>
          handPlaced.some((h) => h.promptId === p.promptId)
            ? p
            : { ...p, groupId: null, secondGroupId: null },
        ),
    });
    const before = useStudentStore.getState().placements;
    const header = pageHeader;

    // The main button at the top, beside the title.
    await waitFor(() =>
      expect(within(header()).getByRole('button', { name: 'Pre-sort for me' })).toHaveClass(
        'bg-teal',
      ),
    );
    const presort = within(header()).getByRole('button', { name: 'Pre-sort for me' });
    await user.click(presort);
    const moved = useStudentStore
      .getState()
      .placements.filter(
        (p) => !p.groupId !== !before.find((b) => b.promptId === p.promptId)?.groupId,
      ).length;
    expect(moved).toBeGreaterThan(0);
    expect(screen.getByText(`Sorted ${moved} prompts`)).toBeInTheDocument();
    expect(within(header()).queryByRole('button', { name: 'Pre-sort for me' })).toBeNull();

    // The toast's Undo puts every card back where it was, in one click.
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(useStudentStore.getState().placements).toEqual(before);
    expect(within(header()).getByRole('button', { name: 'Pre-sort for me' })).toBeInTheDocument();

    // "Undo pre-sort" does the same until the student moves a card.
    await user.click(within(header()).getByRole('button', { name: 'Pre-sort for me' }));
    await user.click(within(header()).getByRole('button', { name: 'Undo pre-sort' }));
    expect(useStudentStore.getState().placements).toEqual(before);

    await user.click(within(header()).getByRole('button', { name: 'Pre-sort for me' }));
    const promptId = useStudentStore.getState().placements.find((p) => p.groupId)!.promptId;
    act(() => useStudentStore.getState().movePrompt(promptId, { kind: 'tray' }));
    expect(within(header()).queryByRole('button', { name: 'Undo pre-sort' })).toBeNull();

    // Everything grouped: a quiet link, not the main button.
    act(() =>
      useStudentStore.setState((st) => ({
        placements: st.placements.map((p) => ({ ...p, groupId: p.groupId ?? st.groups[0]!.id })),
      })),
    );
    expect(within(header()).getByRole('button', { name: 'Pre-sort for me' })).not.toHaveClass(
      'bg-teal',
    );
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

  it('shows the full prompt on hover and in a popover from a card or a By school chip', async () => {
    const user = userEvent.setup();
    start();
    setPlacement('rice-1', null);
    const rice = useStudentStore.getState().prompts.find((p) => p.id === 'rice-1')!;
    const card = await within(tray()).findByRole('button', { name: /^Rice, 150 words/ });
    const text = within(card).getByRole('button', { name: 'Show the full Rice prompt' });
    expect(text).toHaveAttribute('title', rice.text);

    await user.click(text);
    let pop = screen.getByRole('dialog', { name: 'Rice, 150 words' });
    expect(within(pop).getByText(rice.text)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(text).toHaveFocus();

    // The top card of a stack opens the popover instead of expanding the stack.
    const box = screen.getByRole('region', { name: /^Why us\?/ });
    const top = within(box).getAllByRole('button', { name: /^Show the full/ })[0]!;
    await user.click(top);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(within(box).getByRole('button', { name: 'Show all' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await user.click(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // By school: a chip opens the popover, with "Show in By essay".
    await user.click(screen.getByRole('radio', { name: 'By school' }));
    const moreSchools = screen.queryByRole('button', { name: /more schools/ });
    if (moreSchools) await user.click(moreSchools);
    const riceBox = await screen.findByRole('region', { name: 'Rice' });
    const chip = within(riceBox).getByRole('button', {
      name: new RegExp(`150 words: ${rice.text.slice(0, 20)}`),
    });
    expect(chip).toHaveAttribute('title', rice.text);
    await user.click(chip);
    pop = screen.getByRole('dialog', { name: 'Rice, 150 words' });
    await user.click(within(pop).getByRole('button', { name: 'Show in By essay' }));
    expect(screen.getByRole('radio', { name: 'By essay' })).toBeChecked();
  });
});
