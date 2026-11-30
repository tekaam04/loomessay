// Written with Claude Code
// A school added after setup (BUILD_GUIDE section 11): its prompts get
// prompt_placements rows and show up in Prompt groups as Not grouped, for
// every way of adding a school (search and paste list share addSchools,
// "Can't find your school?" is saveAddedSchool, schools needing the student's
// prompts use saveSchoolPrompts). The pill, the bottom bar and each school's
// "N prompts" agree, and a prompt still missing its row counts and shows too.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { ToastViewport } from '@/components';
import { demoProfile, schoolPrompts } from '@/lib/mock';
import { seedStudentStore } from '@/test/studentFixture';

// Supabase stand-in: school_prompts selects return the seed prompts (filtered
// by .in('school_id', ...)); inserts return rows with new ids; writes are logged.
const writes: { table: string; op: string; arg: unknown }[] = [];
let nextId = 0;
vi.mock('@/lib/supabase', () => {
  const chain = (table: string): Record<string, unknown> => {
    let data: unknown = [];
    let selecting = false;
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) => Promise.resolve({ data, error: null }).then(ok),
    };
    c.select = () => {
      if (!writes.some((w) => w.table === table && w.op === 'insert')) selecting = true;
      return c;
    };
    c.in = (col: string, ids: string[]) => {
      if (selecting && table === 'school_prompts' && col === 'school_id')
        data = schoolPrompts
          .filter((p) => ids.includes(p.schoolId))
          .map((p) => ({ id: p.id, school_id: p.schoolId }));
      return c;
    };
    for (const m of ['eq', 'order', 'maybeSingle']) c[m] = () => c;
    c.single = () => {
      if (Array.isArray(data)) data = data[0] ?? null;
      return c;
    };
    for (const op of ['insert', 'upsert', 'update', 'delete'])
      c[op] = (arg: unknown) => {
        selecting = false;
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

function start(path: string) {
  useUserStore.setState({
    authReady: true,
    signedIn: true,
    userId: demoProfile.id,
    profile: { ...demoProfile, tipsDismissed: ['prompt-groups-drag'] },
    onboardingDone: true,
    aboutStep: 5,
    setupStep: 4,
    setupDone: true,
  });
  seedStudentStore();
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <ToastViewport />
    </MemoryRouter>,
  );
}

const harvardIds = schoolPrompts.filter((p) => p.schoolId === 'harvard').map((p) => p.id);
const placementIds = () => new Set(useStudentStore.getState().placements.map((p) => p.promptId));

beforeEach(() => {
  writes.length = 0;
  nextId = 0;
});

describe('a school added after setup', () => {
  it('copies its prompts into prompt_placements as Not grouped (search and paste list)', async () => {
    start('/home');
    // Harvard is a seed school with prompts that isn't on the demo list yet.
    useStudentStore.setState({
      placements: useStudentStore
        .getState()
        .placements.filter((p) => !harvardIds.includes(p.promptId)),
    });
    expect(useStudentStore.getState().addSchools(['harvard'])).toBe(1);

    await waitFor(() => expect(harvardIds.every((id) => placementIds().has(id))).toBe(true));
    const upserted = writes
      .filter((w) => w.table === 'prompt_placements' && w.op === 'upsert')
      .flatMap((w) => w.arg as { prompt_id: string }[])
      .map((r) => r.prompt_id);
    expect(upserted).toEqual(expect.arrayContaining(harvardIds));
    for (const id of harvardIds)
      expect(useStudentStore.getState().placements.find((p) => p.promptId === id)).toMatchObject({
        groupId: null,
        secondGroupId: null,
      });
  });

  it('shows a prompt with no placement row yet, and every count agrees', async () => {
    const user = userEvent.setup();
    start('/setup/prompt-groups');
    // Harvard on the list, but its rows never saved.
    useStudentStore.setState((s) => ({
      list: [...s.list, { schoolId: 'harvard', inMainEssay: true, noSupplement: false }],
      placements: s.placements.filter((p) => !harvardIds.includes(p.promptId)),
    }));
    const st = useStudentStore.getState();
    const onList = new Set(st.list.map((l) => l.schoolId));
    const total = st.prompts.filter((p) => onList.has(p.schoolId)).length;

    expect(
      await screen.findByText(`${total} prompts from ${onList.size} schools`),
    ).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`^${total} prompts → `))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${harvardIds.length} not grouped`))).toBeInTheDocument();
    const tray = screen.getByRole('region', { name: /^Not grouped/ });
    expect(within(tray).getAllByRole('button', { name: /^Harvard, / }).length).toBeGreaterThan(0);

    // Moving one creates its row.
    const [card] = within(tray).getAllByRole('button', { name: /^Harvard, / });
    await user.click(within(card!).getByRole('button', { name: 'Move Harvard prompt' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Community' }));
    expect(
      useStudentStore.getState().placements.filter((p) => harvardIds.includes(p.promptId)),
    ).toHaveLength(1);

    // By school: the per-school counts add up to the same total.
    await user.click(screen.getByRole('radio', { name: 'By school' }));
    const more = screen.queryByRole('button', { name: /more schools/ });
    if (more) await user.click(more);
    const counts = screen
      .getAllByText(/^Due .*, \d+ prompts?/)
      .map((el) => Number(/, (\d+) prompts?/.exec(el.textContent ?? '')![1]));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(total);
    const harvard = screen.getByRole('region', { name: 'Harvard' });
    expect(
      within(harvard).getByText(new RegExp(`${harvardIds.length} prompts`)),
    ).toBeInTheDocument();
  });
});
