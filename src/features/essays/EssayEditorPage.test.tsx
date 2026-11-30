// Written with Claude Code
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { ToastViewport, useToastStore } from '@/components';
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

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname}</output>;
}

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
  useToastStore.setState({ toasts: [] });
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
  // Penn and Rice share the 150 limit but each gets its own version.
  const ids = ['Duke', 'Emory', 'Penn', 'Rice'];
  const limits = [250, 200, 150, 150];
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
      <ToastViewport />
      <PathSpy />
    </MemoryRouter>,
  );
}

const versions = () => within(screen.getByRole('navigation', { name: 'Versions' }));

const pasteEvent = (plain: string) => ({
  clipboardData: {
    getData: (type: string) => (type === 'text/plain' ? plain : '<b style="color:red">x</b>'),
  },
});

describe('essay editor', () => {
  it('has one tab per school, even with a shared limit, with its own chip', () => {
    start('/essays/g');
    expect(screen.getByRole('heading', { name: /Community essay/ })).toBeInTheDocument();
    const labels = versions()
      .getAllByRole('link')
      .map((a) => a.textContent);
    expect(labels).toEqual([
      'Base draft170 words',
      'Duke 250Room for 80',
      'Emory 200Fits',
      'Penn 150Cut 20',
      'Rice 150Cut 20',
    ]);
    expect(screen.getByRole('button', { name: 'Mark complete' })).toBeDisabled();
  });

  it('saves a copy of the base the first time a school tab opens, then edits it alone', async () => {
    start('/essays/g/school-Rice');
    expect(screen.getByText('Only Rice sees this version.')).toBeInTheDocument();
    expect(screen.getByText('Rice asks, 150 words')).toBeInTheDocument();
    expect(screen.getByText('Copied from base')).toBeInTheDocument();
    await waitFor(() =>
      expect(upserts[0]?.rows).toEqual([
        expect.objectContaining({ version_key: 'school:Rice', body: words(170) }),
      ]),
    );
    fireEvent.change(screen.getByLabelText('Rice 150'), { target: { value: words(140) } });
    expect(screen.getByText('Saving…')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Saved just now')).toBeInTheDocument(), {
      timeout: 2000,
    });
    expect(upserts.at(-1)!.rows).toEqual([
      expect.objectContaining({ group_id: 'g', version_key: 'school:Rice', body: words(140) }),
    ]);
    // Rice fits now; Penn shares the limit but keeps its own (base) copy.
    expect(versions().getByRole('link', { name: /Rice 150.*Fits/ })).toBeInTheDocument();
    expect(versions().getByRole('link', { name: /Penn 150.*Cut 20/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark complete' })).toBeDisabled();
  });

  it('copies from base again', () => {
    start('/essays/g/school-Rice');
    fireEvent.change(screen.getByLabelText('Rice 150'), { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copy from base again' }));
    expect(screen.getByLabelText('Rice 150')).toHaveValue(words(170));
  });

  it("sends an old word-limit link to that limit's first school", () => {
    start('/essays/g/150');
    expect(screen.getByTestId('path')).toHaveTextContent('/essays/g/school-Penn');
  });

  it('pastes clean text at the cursor, then shows the counts with Undo', async () => {
    start('/essays/g', '');
    expect(screen.queryByRole('button', { name: 'Paste from Google Docs' })).toBeNull();
    const box = screen.getByLabelText('Base draft') as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: 'Start. End.' } });
    box.setSelectionRange(7, 7);
    // The draft ends up 170 words: "Start." + 100 + 68 + "End."; the paste's
    // closing line break keeps "End." in its own paragraph.
    fireEvent.paste(box, pasteEvent(`${words(100)}\r\n${words(68)}\r\n`));
    expect(box).toHaveValue(`Start. ${words(100)}\n\n${words(68)}\n\nEnd.`);
    expect(
      screen.getByText(
        '170 words. Duke 250 has room for 80, Emory 200 fits, Penn 150 needs 20 cut, Rice 150 needs 20 cut.',
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(box).toHaveValue('Start. End.');
  });

  it('shows no counts for a short paste', () => {
    start('/essays/g', '');
    const box = screen.getByLabelText('Base draft');
    fireEvent.paste(box, pasteEvent('just a few words'));
    expect(box).toHaveValue('just a few words');
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
  });

  it('opens the main essay with one 650-word draft', () => {
    start('/essays/main');
    expect(screen.getByRole('heading', { name: /Main essay/ })).toBeInTheDocument();
    expect(versions().getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText(/0 \/ 650 words/)).toBeInTheDocument();
  });
});
