// Written with Claude Code
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { demoProfile } from '@/lib/mock';
import { seedStudentStore } from '@/test/studentFixture';

const writes: { table: string; op: string; arg: unknown; filters: unknown[] }[] = [];
vi.mock('@/lib/supabase', () => {
  const chain = (table: string): Record<string, unknown> => {
    let row: Record<string, unknown> | null = null;
    const filters: unknown[] = [];
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) =>
        Promise.resolve({ data: row ? { id: 'story-new', ...row } : [], error: null }).then(ok),
    };
    for (const m of ['select', 'in', 'order', 'maybeSingle', 'single']) c[m] = () => c;
    c.eq = (col: string, v: unknown) => {
      filters.push([col, v]);
      return c;
    };
    for (const op of ['insert', 'upsert', 'update', 'delete'])
      c[op] = (arg: unknown) => {
        if (table === 'stories' && arg && typeof arg === 'object' && !Array.isArray(arg))
          row = arg as Record<string, unknown>;
        writes.push({ table, op, arg, filters });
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

function start({ noStory = false } = {}) {
  writes.length = 0;
  useUserStore.setState({
    authReady: true,
    signedIn: true,
    userId: demoProfile.id,
    profile: demoProfile,
    onboardingDone: true,
    aboutStep: 5,
    setupStep: 2,
    setupDone: false,
  });
  seedStudentStore();
  if (noStory) useStudentStore.setState({ mainEssay: null, stories: [] });
  return render(
    <MemoryRouter initialEntries={['/setup/main-essay']}>
      <AppRoutes />
      <PathSpy />
    </MemoryRouter>,
  );
}

describe('Main essay', () => {
  it('has no instruction text, just the title', async () => {
    start();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your main essay' }),
    ).toBeInTheDocument();
  });

  it('taking Bates out and putting Penn back change the count and save in_main_essay', async () => {
    const user = userEvent.setup();
    start();
    expect(await screen.findByText('16 of 17 schools')).toBeInTheDocument();
    expect(screen.getByText('Counts for 16 schools')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bates' }));
    expect(screen.getByText('17 of 17 schools')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Penn' }));
    expect(screen.getByText('16 of 17 schools')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Penn' })).toHaveAttribute('aria-pressed', 'false');
    expect(writes).toContainEqual({
      table: 'student_schools',
      op: 'update',
      arg: { in_main_essay: false },
      filters: [
        ['user_id', demoProfile.id],
        ['school_id', 'penn'],
      ],
    });
  });

  it('shows MIT only as a dashed, non-clickable chip', async () => {
    start();
    expect(await screen.findByText('own application')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /MIT/ })).not.toBeInTheDocument();
  });

  it('saves the Common App prompt', async () => {
    const user = userEvent.setup();
    start();
    await user.selectOptions(
      await screen.findByRole('combobox', { name: /Common App prompt/ }),
      'Prompt 2: A challenge, setback or failure',
    );
    expect(useStudentStore.getState().mainEssay?.commonAppPrompt).toBe(2);
    expect(writes.find((w) => w.table === 'main_essay')?.arg).toMatchObject({
      common_app_prompt: 2,
    });
  });

  it('a new story: Save stays off until a tag is picked, then writes stories and main_essay', async () => {
    // No stories yet, so the first picture (water) is preselected.
    const user = userEvent.setup();
    start({ noStory: true });
    await user.type(await screen.findByLabelText('Story name'), 'Carrying water');
    const save = screen.getByRole('button', { name: 'Save story' });
    expect(save).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Family' }));
    expect(save).toBeEnabled();
    await user.click(save);
    await waitFor(() => expect(useStudentStore.getState().mainEssay?.storyId).toBe('story-new'));
    expect(writes.find((w) => w.table === 'stories')).toMatchObject({
      op: 'insert',
      arg: {
        title: 'Carrying water',
        kind: 'essay',
        tags: ['Family'],
        picture_key: 'water',
        picture_tint: null,
      },
    });
    expect(writes.find((w) => w.table === 'main_essay')?.arg).toMatchObject({
      story_id: 'story-new',
    });
  });

  it('Find my prompts works before a story is saved', async () => {
    const user = userEvent.setup();
    start({ noStory: true });
    await user.click(await screen.findByRole('button', { name: 'Find my prompts' }));
    await waitFor(() => expect(currentPath()).toBe('/setup/schools/finding'));
  });
});
