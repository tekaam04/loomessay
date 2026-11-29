// Written with Claude Code
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { useStudentStore, type CatalogSchool } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { demoProfile } from '@/lib/mock';

const upserts: { table: string; rows: unknown }[] = [];
vi.mock('@/lib/supabase', () => {
  const chain = (table: string): Record<string, unknown> => {
    const c: Record<string, unknown> = {
      then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok),
    };
    for (const m of ['select', 'in', 'order', 'maybeSingle', 'single', 'eq', 'delete', 'insert'])
      c[m] = () => c;
    c.upsert = (rows: unknown) => {
      upserts.push({ table, rows });
      return c;
    };
    return c;
  };
  return { supabase: { from: chain }, accessToken: async () => null };
});
vi.mock('@/lib/data', () => ({ fetchHelloRow: async () => null }));

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
const school = (id: string, deadlineAt: string): CatalogSchool => ({
  id,
  name: id,
  shortName: id,
  aliases: [],
  city: '',
  state: '',
  application: 'common_app',
  deadlineAt,
  promptCount: 1,
});

function start(path: string, base = words(170)) {
  upserts.length = 0;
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
  const ids = ['Duke', 'Emory', 'Rice'];
  const limits = [250, 200, 150];
  useStudentStore.setState({
    loadedFor: demoProfile.id,
    loadError: false,
    catalog: ids.map((id) => school(id, '2026-11-16T04:59:00Z')),
    list: ids.map((schoolId) => ({ schoolId, inMainEssay: true })),
    prompts: ids.map((id, i) => ({
      id: `p-${id}`,
      schoolId: id,
      text: `${id} community prompt`,
      wordLimit: limits[i]!,
      addedBy: null,
    })),
    placements: ids.map((id) => ({ promptId: `p-${id}`, groupId: 'g', secondGroupId: null })),
    groups: [{ id: 'g', name: 'Community', colorKey: 'community', needsStory: true, position: 0 }],
    mainEssay: { commonAppPrompt: 5, wordLimit: 650, storyId: null },
    stories: [],
    groupStory: {},
    overrides: [],
    drafts: [{ groupId: 'g', versionKey: 'base', body: base, googleDocUrl: null, complete: false }],
  });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

const versions = () => within(screen.getByRole('navigation', { name: 'Versions' }));

describe('essay editor', () => {
  it('shows Fits at 200, Room for 80 at 250 and Cut 20 at 150 for a 170-word base', () => {
    start('/essays/g');
    expect(screen.getByRole('heading', { name: /Community essay/ })).toBeInTheDocument();
    expect(versions().getByRole('link', { name: /Base draft.*170 words/ })).toBeInTheDocument();
    expect(versions().getByRole('link', { name: /250: Duke.*Room for 80/ })).toBeInTheDocument();
    expect(versions().getByRole('link', { name: /200: Emory.*Fits/ })).toBeInTheDocument();
    expect(versions().getByRole('link', { name: /150: Rice.*Cut 20/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark complete' })).toBeDisabled();
  });

  it('starts a limit tab as a copy of the base and autosaves edits after 800 ms', async () => {
    start('/essays/g/150');
    expect(screen.getByText('Only Rice sees this version.')).toBeInTheDocument();
    expect(screen.getByText('Copied from base')).toBeInTheDocument();
    const box = screen.getByLabelText('150: Rice');
    fireEvent.change(box, { target: { value: words(140) } });
    expect(screen.getByText('Saving…')).toBeInTheDocument();
    expect(upserts).toHaveLength(0);
    await waitFor(() => expect(screen.getByText('Saved just now')).toBeInTheDocument(), {
      timeout: 2000,
    });
    expect(upserts).toHaveLength(1);
    expect(upserts[0]!.rows).toEqual([
      expect.objectContaining({ group_id: 'g', version_key: 'limit:150', body: words(140) }),
    ]);
    // Every tab fits or has room now, so Mark complete turns on.
    expect(versions().getByRole('link', { name: /150: Rice.*Fits/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark complete' })).toBeEnabled();
  });

  it('copies from base again', async () => {
    start('/essays/g/150');
    fireEvent.change(screen.getByLabelText('150: Rice'), { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copy from base again' }));
    expect(screen.getByLabelText('150: Rice')).toHaveValue(words(170));
  });

  it('pastes plain text with its paragraphs as the base draft', async () => {
    start('/essays/g', '');
    expect(screen.getByText('No draft yet')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Paste from Google Docs' })[0]!);
    const dialog = screen.getByRole('dialog', { name: 'Paste from Google Docs' });
    const area = within(dialog).getByLabelText('Your essay text');
    fireEvent.paste(area, {
      clipboardData: {
        getData: (type: string) =>
          type === 'text/plain' ? `${words(100)}\r\n${words(70)}` : '<b>x</b>',
      },
    });
    expect(within(dialog).getByText('Counting words…')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        within(dialog).getByText('170 words. 200 fits, 250 has room for 80, 150 needs 20 cut.'),
      ).toBeInTheDocument(),
    );
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: 'Use as base draft' }));
    });
    expect(screen.getByLabelText('Base draft')).toHaveValue(`${words(100)}\n\n${words(70)}`);
  });

  it('opens the main essay with one 650-word draft', () => {
    start('/essays/main');
    expect(screen.getByRole('heading', { name: /Main essay/ })).toBeInTheDocument();
    expect(versions().getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText(/0 \/ 650 words/)).toBeInTheDocument();
  });
});
