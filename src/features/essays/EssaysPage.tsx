// Written with Claude Code
// Essays (BUILD_GUIDE sections 9 and 15; Figma "Essays overview",
// "Essays (by school)"). By essay: the Main essay first, then one card per
// essay group with its status, story and first prompts; clicking a card opens
// its pop-up (?group=<id>, so back and reload keep it). By school: the schools
// table. Filter chips narrow the cards by status.
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStudentData } from '@/app/studentStore';
import {
  Button,
  EssayStatusChip,
  Page,
  SegmentedToggle,
  StoryPicture,
  TextLink,
} from '@/components';
import { cn } from '@/lib/cn';
import { commonAppPrompt } from '@/lib/commonApp';
import { essayPath, essayTitle, MAIN_ESSAY_ROUTE, type EssayStatus } from '@/lib/essayVersions';
import { formatDeadlineDate } from '@/lib/timezone';
import type { Story } from '@/lib/types';
import { FilterChips } from '@/features/daily/FilterChips';
import { SchoolTable } from '@/features/daily/SchoolTable';
import { EssayGroupDialog, MainEssayDialog } from './EssayGroupDialog';
import { useEssays, type GroupSummary } from './useEssays';

type View = 'essay' | 'school';
type Filter = 'all' | EssayStatus;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function EssaysPage() {
  const [params, setParams] = useSearchParams();
  const { ready } = useStudentData();
  const essays = useEssays();
  const [filter, setFilter] = useState<Filter>('all');
  const view: View = params.get('view') === 'school' ? 'school' : 'essay';
  const open = params.get('group');

  const setView = (v: View) =>
    setParams(
      (p) => {
        if (v === 'school') p.set('view', 'school');
        else p.delete('view');
        return p;
      },
      { replace: true },
    );
  const openGroup = (id: string) =>
    setParams((p) => {
      p.set('group', id);
      return p;
    });
  const closeGroup = () =>
    setParams((p) => {
      p.delete('group');
      return p;
    });

  const all = essays.groups;
  // The main essay counts as one essay alongside the groups.
  const statuses = [essays.main.status, ...all.map((g) => g.status)];
  const drafted = statuses.filter((x) => x !== 'not-started').length;
  const prompts = all.reduce((n, g) => n + g.essays.length, 0);
  const subtitle = ready
    ? view === 'school'
      ? `${plural(statuses.length, 'essay')} across ${plural(essays.schools.length, 'school')}, sorted by deadline`
      : `${plural(essays.schools.length, 'school')}, ${plural(prompts, 'prompt')} in ${plural(all.length, 'group')}, ${plural(drafted, 'essay')} drafted`
    : undefined;
  const count = (f: Filter) => statuses.filter((x) => f === 'all' || x === f).length;
  const shown = all.filter((g) => filter === 'all' || g.status === filter);
  const showMain = filter === 'all' || essays.main.status === filter;
  const openSummary = open ? all.find((g) => g.group.id === open) : undefined;

  return (
    <Page
      title="Essays"
      subtitle={subtitle}
      actions={
        <SegmentedToggle<View>
          label="Show essays"
          value={view}
          onChange={setView}
          options={[
            { value: 'essay', label: 'By essay' },
            { value: 'school', label: 'By school' },
          ]}
        />
      }
    >
      {!ready ? (
        <p className="text-muted">Loading your essays…</p>
      ) : view === 'school' ? (
        <SchoolTable schools={essays.schoolSummaries} timeZone={essays.timeZone} />
      ) : all.length === 0 && essays.schools.length === 0 ? (
        <p className="rounded-card border border-dashed border-edge bg-white/60 p-6 text-14 text-muted">
          No essays yet. <TextLink to="/settings/setup/schools">Add your schools</TextLink> and
          group their prompts to see them here.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <FilterChips<Filter>
            label="Show essays by status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All essays (${count('all')})` },
              { value: 'not-started', label: `Not started (${count('not-started')})` },
              { value: 'drafting', label: `Drafting (${count('drafting')})` },
              { value: 'complete', label: `Complete (${count('complete')})` },
            ]}
          />
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {showMain && (
              <li>
                <MainCard essays={essays} onOpen={() => openGroup(MAIN_ESSAY_ROUTE)} />
              </li>
            )}
            {shown.map((g) => (
              <li key={g.group.id}>
                <GroupCard
                  n={all.indexOf(g) + 1}
                  summary={g}
                  story={g.storyId ? essays.storyById.get(g.storyId) : undefined}
                  first={essays.writeNext?.group.id === g.group.id}
                  timeZone={essays.timeZone}
                  onOpen={() => openGroup(g.group.id)}
                />
              </li>
            ))}
          </ul>
          {shown.length === 0 && !showMain && <p className="text-14 text-muted">No essays here.</p>}
        </div>
      )}

      {ready && open === MAIN_ESSAY_ROUTE && (
        <MainEssayDialog main={essays.main} essays={essays} onClose={closeGroup} />
      )}
      {ready && openSummary && (
        <EssayGroupDialog summary={openSummary} essays={essays} onClose={closeGroup} />
      )}
      {ready && open && open !== MAIN_ESSAY_ROUTE && !openSummary && (
        <p className="mt-4 text-14 text-muted" role="status">
          That essay group isn't on your list anymore.
        </p>
      )}
    </Page>
  );
}

/** A card that opens its pop-up when clicked anywhere outside its own controls. */
function CardShell({
  highlighted,
  label,
  onOpen,
  children,
}: {
  highlighted?: boolean;
  label: string;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  return (
    <article
      aria-label={label}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a,button')) onOpen();
      }}
      className={cn(
        'flex h-full cursor-pointer flex-col gap-3 rounded-xl border bg-white p-4 transition-colors hover:bg-paper',
        highlighted ? 'border-2 border-marigold p-[15px]' : 'border-border',
      )}
    >
      {children}
    </article>
  );
}

function StoryPill({ story, none }: { story: Story | undefined; none: string }) {
  return story ? (
    <span className="flex w-fit items-center gap-2 rounded-[22px] bg-subtle py-1.5 pr-3.5 pl-1.5 text-14">
      <StoryPicture pictureKey={story.pictureKey} pictureUrl={story.pictureUrl} size={22} />
      {story.title}
    </span>
  ) : (
    <span className="w-fit rounded-[22px] bg-subtle px-3.5 py-1 text-13 text-muted-strong">
      {none}
    </span>
  );
}

function CardTitle({
  n,
  title,
  status,
  onOpen,
}: {
  n: number | null;
  title: string;
  status: EssayStatus;
  onOpen: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5">
      {n !== null && (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-subtle text-12 font-semibold text-muted-strong">
          {n}
        </span>
      )}
      <h2 className="flex-1 text-18 font-semibold">
        <button type="button" onClick={onOpen} className="text-left hover:underline">
          {title}
        </button>
      </h2>
      <EssayStatusChip status={status} />
    </div>
  );
}

const actionLabel = (s: EssayStatus) =>
  s === 'not-started' ? 'Start writing' : s === 'drafting' ? 'Continue writing' : 'Open';

function GroupCard({
  n,
  summary,
  story,
  first,
  timeZone,
  onOpen,
}: {
  n: number;
  summary: GroupSummary;
  story: Story | undefined;
  first: boolean;
  timeZone: string;
  onOpen: () => void;
}) {
  const navigate = useNavigate();
  const { group, essays, status } = summary;
  const next = essays[0] && formatDeadlineDate(essays[0].school.deadlineAt, timeZone);
  const more = essays.length - 2;
  return (
    <CardShell highlighted={first} label={group.name} onOpen={onOpen}>
      <CardTitle n={n} title={group.name} status={status} onOpen={onOpen} />
      <p className="text-14 text-muted-strong">
        {plural(essays.length, 'prompt')}, {plural(summary.schoolIds.length, 'school')}
        {next ? `, next due ${next}` : ''}
      </p>
      <StoryPill story={story} none={group.needsStory ? 'No story yet' : 'No story needed'} />
      <ul className="flex flex-col gap-1.5 text-14">
        {essays.slice(0, 2).map((e) => (
          <li key={e.promptId} className="truncate">
            {e.school.shortName}: {e.text}
            {!group.needsStory && ` (${e.wordLimit} words)`}
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button
          type="button"
          onClick={onOpen}
          className="w-fit text-13 font-semibold text-teal hover:text-teal-dark hover:underline"
        >
          + {plural(more, 'more prompt')}
        </button>
      )}
      <div className="mt-auto flex items-center justify-between pt-2">
        {group.needsStory ? (
          <Button
            variant={status === 'not-started' ? 'primary' : 'secondary'}
            onClick={() => navigate(essayPath(group.id))}
          >
            {actionLabel(status)}
          </Button>
        ) : (
          <Button variant="secondary" onClick={onOpen}>
            Answer here
          </Button>
        )}
        {first && (
          <span className="text-12 font-semibold tracking-label text-muted-strong">
            {status === 'not-started' ? 'WRITE THIS FIRST' : 'WRITE NEXT'}
          </span>
        )}
      </div>
    </CardShell>
  );
}

function MainCard({
  essays,
  onOpen,
}: {
  essays: ReturnType<typeof useEssays>;
  onOpen: () => void;
}) {
  const navigate = useNavigate();
  const { main } = essays;
  const story = main.storyId ? essays.storyById.get(main.storyId) : undefined;
  const prompt = commonAppPrompt(main.commonAppPrompt);
  return (
    <CardShell label="Main essay" onOpen={onOpen}>
      <CardTitle n={null} title={essayTitle('Main')} status={main.status} onOpen={onOpen} />
      <p className="text-14 text-muted-strong">
        {prompt ? `Common App prompt ${prompt.number}` : 'Common App personal essay'}, {main.limit}{' '}
        words, {plural(main.readers.length, 'school')}
      </p>
      <StoryPill story={story} none="No story yet" />
      {main.notReading.length > 0 && (
        <p className="text-14 text-muted">
          Not reading it:{' '}
          {main.notReading.map((x) => `${x.school.shortName} (${x.reason})`).join(', ')}
        </p>
      )}
      <div className="mt-auto pt-2">
        <Button
          variant={main.status === 'not-started' ? 'primary' : 'secondary'}
          onClick={() => navigate(essayPath(null, 'main'))}
        >
          {actionLabel(main.status)}
        </Button>
      </div>
    </CardShell>
  );
}
