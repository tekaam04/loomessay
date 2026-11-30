// Written with Claude Code
// Stories by school grid: a cell just shows its story (no "only" marks), the
// cell menu sets one school's story or "No story", and the column header's
// "Remove from column" clears the column story.
import { DndContext } from '@dnd-kit/core';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useStudentStore } from '@/app/studentStore';
import { seedStudentStore } from '@/test/studentFixture';
import { StoriesGrid } from './StoriesGrid';
import { useGrid } from './useGrid';

vi.mock('@/lib/supabase', () => {
  const chain = (): Record<string, unknown> => {
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok),
    };
    for (const m of ['select', 'in', 'eq', 'order', 'maybeSingle', 'single']) c[m] = () => c;
    for (const op of ['insert', 'upsert', 'update', 'delete']) c[op] = () => c;
    return c;
  };
  return { supabase: { from: chain }, accessToken: async () => null };
});

function Grid() {
  const { grid, schools, stories, storyById } = useGrid();
  return (
    <StoriesGrid
      grid={grid}
      schools={schools}
      stories={stories}
      storyById={storyById}
      schoolHref={(id) => `/schools/${id}`}
      dropColumnId={null}
    />
  );
}

/** Renders the grid with every school showing (Penn is past the first 8). */
async function renderGrid(user: ReturnType<typeof userEvent.setup>) {
  render(
    <MemoryRouter>
      <DndContext>
        <Grid />
      </DndContext>
    </MemoryRouter>,
  );
  await user.click(screen.getByRole('button', { name: /more schools/ }));
}

const pennCommunity = () => screen.getByRole('button', { name: /^Penn, Community:/ });

describe('Stories by school grid', () => {
  beforeEach(() => seedStudentStore());

  it('shows a school-only story with no "only" badge', async () => {
    await renderGrid(userEvent.setup());
    expect(screen.queryByText(/ only$/)).toBeNull();
    expect(pennCommunity()).toHaveAccessibleName(expect.not.stringMatching(/only/));
  });

  it('cell menu: Same as the column, No story, and stories the school already hears', async () => {
    const user = userEvent.setup();
    await renderGrid(user);
    await user.click(pennCommunity());
    const menu = screen.getByRole('menu', { name: 'Penn: Community' });
    expect(within(menu).queryByText(/Story for Penn only/)).toBeNull();
    expect(within(menu).getByRole('menuitemradio', { name: 'Same as the column' })).toBeVisible();
    // The main essay story counts as one Penn already hears.
    expect(within(menu).getAllByText('Penn already hears this').length).toBeGreaterThan(0);

    await user.click(within(menu).getByRole('menuitemradio', { name: 'No story' }));
    expect(useStudentStore.getState().overrides.find((o) => o.schoolId === 'penn')).toMatchObject({
      groupId: 'g-community',
      storyId: null,
    });
    expect(pennCommunity()).toHaveAccessibleName('Penn, Community: needs a story');
    // The column keeps its story.
    expect(useStudentStore.getState().groupStory['g-community']).toBe('s-water');
  });

  it('picking a story in a cell never fills the column', async () => {
    const user = userEvent.setup();
    useStudentStore.setState({
      groupStory: { ...useStudentStore.getState().groupStory, 'g-community': null },
      overrides: [],
    });
    await renderGrid(user);
    await user.click(pennCommunity());
    const menu = screen.getByRole('menu', { name: 'Penn: Community' });
    expect(within(menu).queryByRole('menuitemradio', { name: 'Same as the column' })).toBeNull();
    const first = within(menu).getAllByRole('menuitemradio')[1]!; // after "No story"
    await user.click(first);
    expect(useStudentStore.getState().groupStory['g-community']).toBeNull();
    expect(useStudentStore.getState().overrides).toHaveLength(1);
  });

  it('Remove from column clears the column story; the header then shows the stories used', async () => {
    const user = userEvent.setup();
    await renderGrid(user);
    await user.click(screen.getByRole('button', { name: 'Community column options' }));
    await user.click(screen.getByRole('menuitem', { name: 'Remove from column' }));
    expect(useStudentStore.getState().groupStory['g-community']).toBeNull();
    // Penn still hears its own story, so its picture shows in the header.
    const header = screen.getByRole('columnheader', { name: /Community/ });
    expect(within(header).getByRole('img')).toBeVisible();
    expect(within(header).queryByText(/differ/)).toBeNull();
  });
});
