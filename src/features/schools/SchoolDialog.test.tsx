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

// Supabase stand-in: inserts return the rows with new ids; everything succeeds.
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
  return <output data-testid="path">{loc.pathname + loc.search}</output>;
}
const currentPath = () => screen.getByTestId('path').textContent;

function start(path: string, { fresh = true, step = 1 as 1 | 2 | 3 } = {}) {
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

const schoolsList = () => screen.getByRole('list', { name: 'Your schools' });

describe("Can't find your school?", () => {
  it('no match ends the results with Add "{typed text}" yourself, which opens the dialog prefilled', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.type(
      await screen.findByRole('combobox', { name: 'Search schools' }),
      'Addis Ababa University',
    );
    const option = screen.getByRole('option', { name: 'Add “Addis Ababa University” yourself' });
    expect(option).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog', { name: 'Add a school' });
    expect(within(dialog).getByLabelText('School name')).toHaveValue('Addis Ababa University');
    expect(within(dialog).getByLabelText('Deadline time')).toHaveValue('23:59');
    expect(within(dialog).getByRole('switch', { name: /Uses the Common App/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('the link under the box is always there; Add school saves the school and prompts as yours', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.click(await screen.findByRole('button', { name: 'Can’t find your school?' }));
    const dialog = screen.getByRole('dialog', { name: 'Add a school' });
    const add = within(dialog).getByRole('button', { name: 'Add school' });
    expect(add).toBeDisabled();

    await user.type(within(dialog).getByLabelText('School name'), 'Hogwarts');
    await user.type(within(dialog).getByLabelText('Deadline date'), '2027-01-05');
    await user.type(within(dialog).getByLabelText('Prompt 1'), 'Why Hogwarts?');
    await user.type(within(dialog).getByLabelText('Prompt 1 word limit'), '250');
    await user.click(within(dialog).getByRole('button', { name: '+ Add another prompt' }));
    await user.type(within(dialog).getByLabelText('Prompt 2'), 'Your house?');
    await user.type(within(dialog).getByLabelText('Prompt 2 word limit'), '100');
    expect(add).toBeEnabled();
    await user.click(add);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes.find((w) => w.table === 'schools')).toMatchObject({
      op: 'insert',
      arg: {
        name: 'Hogwarts',
        application: 'common_app',
        deadline_at: '2027-01-06T04:59:00.000Z',
        added_by: demoProfile.id,
      },
    });
    const promptsWrite = writes.find((w) => w.table === 'school_prompts')!;
    expect(promptsWrite.arg).toEqual([
      expect.objectContaining({ text: 'Why Hogwarts?', word_limit: 250, added_by: demoProfile.id }),
      expect.objectContaining({ text: 'Your house?', word_limit: 100, added_by: demoProfile.id }),
    ]);
    const row = within(schoolsList()).getByText('Hogwarts').closest('li')!;
    expect(within(row).getByText('Added by you')).toBeInTheDocument();
    expect(within(row).getByText('2 prompts')).toBeInTheDocument();
  });

  it('"No supplement" saves no prompts and the school then behaves like any school', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.click(await screen.findByRole('button', { name: 'Can’t find your school?' }));
    const dialog = screen.getByRole('dialog', { name: 'Add a school' });
    await user.type(within(dialog).getByLabelText('School name'), 'Small College');
    await user.type(within(dialog).getByLabelText('Deadline date'), '2027-02-01');
    await user.click(within(dialog).getByRole('switch', { name: /Uses the Common App/ }));
    await user.click(within(dialog).getByRole('button', { name: 'No supplement' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add school' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes.some((w) => w.table === 'school_prompts')).toBe(false);
    const row = within(schoolsList()).getByText('Small College').closest('li')!;
    expect(within(row).getByText('No supplement')).toBeInTheDocument();
    // An own-application school: on Main essay it is a dashed chip, not a toggle.
    await user.click(screen.getByRole('button', { name: 'Continue to main essay' }));
    expect(await screen.findByText('own application')).toBeInTheDocument();
  });

  it('can edit and remove a school you added', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.click(await screen.findByRole('button', { name: 'Can’t find your school?' }));
    let dialog = screen.getByRole('dialog', { name: 'Add a school' });
    await user.type(within(dialog).getByLabelText('School name'), 'Hogwarts');
    await user.type(within(dialog).getByLabelText('Deadline date'), '2027-01-05');
    await user.type(within(dialog).getByLabelText('Prompt 1'), 'Why Hogwarts?');
    await user.type(within(dialog).getByLabelText('Prompt 1 word limit'), '250');
    await user.click(within(dialog).getByRole('button', { name: 'Add school' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Edit Hogwarts' }));
    dialog = screen.getByRole('dialog', { name: 'Edit Hogwarts' });
    expect(within(dialog).getByLabelText('Prompt 1')).toHaveValue('Why Hogwarts?');
    await user.clear(within(dialog).getByLabelText('Prompt 1 word limit'));
    await user.type(within(dialog).getByLabelText('Prompt 1 word limit'), '300');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes).toContainEqual({
      table: 'school_prompts',
      op: 'update',
      arg: { text: 'Why Hogwarts?', word_limit: 300 },
    });

    // Remove takes it off the list only: the school and its prompt stay saved.
    await user.click(screen.getByRole('button', { name: 'Remove Hogwarts' }));
    expect(screen.getByText('No schools yet')).toBeInTheDocument();
    expect(writes.some((w) => w.table === 'schools' && w.op === 'delete')).toBe(false);
    expect(writes.some((w) => w.table === 'school_prompts' && w.op === 'delete')).toBe(false);
    expect(await screen.findByRole('button', { name: 'Undo' })).toBeInTheDocument();

    // It stays in search as "Added by you"; adding it back brings its prompt back.
    await user.type(screen.getByRole('combobox', { name: 'Search schools' }), 'Hogwarts');
    const option = screen.getByRole('option', { name: /Hogwarts/ });
    expect(option).toHaveTextContent('Added by you');
    expect(option).toHaveTextContent('1 prompt');
    await user.keyboard('{Enter}');
    const row = within(schoolsList()).getByText('Hogwarts').closest('li')!;
    expect(within(row).getByText('1 prompt')).toBeInTheDocument();
    expect(within(row).getByText('Added by you')).toBeInTheDocument();
  });
});

describe('schools that need your prompts', () => {
  it('shows "Add its prompts"; the dialog locks name, deadline and switch; prompts save as yours', async () => {
    const user = userEvent.setup();
    start('/setup/schools');
    await user.type(await screen.findByRole('combobox', { name: 'Search schools' }), 'Emory');
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('You add its prompts');
    await user.keyboard('{Enter}');
    const row = within(schoolsList()).getByText('Emory').closest('li')!;
    await user.click(within(row).getByRole('button', { name: 'Add its prompts' }));

    const dialog = screen.getByRole('dialog', { name: 'Emory University’s prompts' });
    expect(within(dialog).getByLabelText('School name')).toHaveAttribute('readonly');
    expect(within(dialog).getByLabelText('Deadline date')).toHaveAttribute('readonly');
    expect(within(dialog).getByRole('switch', { name: /Uses the Common App/ })).toBeDisabled();
    expect(within(dialog).getByLabelText('Prompt 1')).toHaveFocus();
    await user.type(within(dialog).getByLabelText('Prompt 1'), 'Why Emory?');
    await user.type(within(dialog).getByLabelText('Prompt 1 word limit'), '200');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(writes.some((w) => w.table === 'schools')).toBe(false); // the seed school is untouched
    expect(writes.find((w) => w.table === 'school_prompts')?.arg).toEqual([
      { school_id: 'emory', text: 'Why Emory?', word_limit: 200, added_by: demoProfile.id },
    ]);
    expect(within(row).getByText('1 prompt')).toBeInTheDocument();
  });

  it('"No supplement" stops it asking', async () => {
    const user = userEvent.setup();
    start('/setup/schools', { fresh: false });
    const row = within(await screen.findByRole('list', { name: 'Your schools' }))
      .getByText('Emory')
      .closest('li')!;
    await user.click(within(row).getByRole('button', { name: 'Add its prompts' }));
    const dialog = screen.getByRole('dialog', { name: 'Emory University’s prompts' });
    await user.click(within(dialog).getByRole('button', { name: 'No supplement' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes).toContainEqual({
      table: 'student_schools',
      op: 'update',
      arg: { no_supplement: true },
    });
    expect(within(row).getByText('No supplement')).toBeInTheDocument();
  });

  it('Find my prompts still works if you skip it, and By school shows the dashed row', async () => {
    const user = userEvent.setup();
    start('/setup/main-essay', { fresh: false, step: 2 });
    await user.click(await screen.findByRole('button', { name: 'Find my prompts' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/prompt-groups'), { timeout: 3000 });
    await user.click(screen.getByRole('radio', { name: 'By school' }));
    const emory = screen.getByRole('region', { name: 'Emory' });
    await user.click(within(emory).getByRole('button', { name: '+ Add Emory’s own essay' }));
    expect(screen.getByRole('dialog', { name: 'Emory University’s prompts' })).toBeInTheDocument();
    // A school with prompts has no dashed row.
    await user.keyboard('{Escape}');
    const more = screen.queryByRole('button', { name: /more schools/ });
    if (more) await user.click(more);
    expect(
      within(screen.getByRole('region', { name: 'Penn' })).queryByRole('button', {
        name: /own essay/,
      }),
    ).not.toBeInTheDocument();
    expect(useStudentStore.getState().list.find((s) => s.schoolId === 'emory')).toBeTruthy();
  });
});
