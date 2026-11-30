// Written with Claude Code
// Home (BUILD_GUIDE sections 9 and 16; Figma "Home", "Home (first essay
// done)", "Home · small window 1024 wide"): the essay to write first with
// Start writing (opens the editor), the next deadline in the student's time
// zone, and every application with its progress. The two top cards stack
// below 1280 px wide, so they stack at 1024.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudentData } from '@/app/studentStore';
import {
  Button,
  CardLabel,
  IconCheckCircle,
  IconChevronRight,
  IconClock,
  Page,
  StoryPicture,
  TextLink,
} from '@/components';
import { essayPath, essayTitle } from '@/lib/essayVersions';
import { daysLeftLabel, nextDeadline } from '@/lib/home';
import { daysUntil, formatDeadlineDate, formatDeadlineFull } from '@/lib/timezone';
import { SegmentBar } from '@/features/daily/Progress';
import { useEssays } from '@/features/essays/useEssays';

const FIRST_ROWS = 8;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function HomePage() {
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const essays = useEssays();
  const [all, setAll] = useState(false);
  const { timeZone, city, groups, writeNext } = essays;

  if (!ready) {
    return (
      <Page title="Home">
        <p className="text-muted">Loading…</p>
      </Page>
    );
  }

  const prompts = groups.reduce((n, g) => n + g.essays.length, 0);
  const drafted = [essays.main.status, ...groups.map((g) => g.status)].filter(
    (x) => x !== 'not-started',
  ).length;
  const anyComplete = groups.some((g) => g.status === 'complete');
  const next = nextDeadline(essays.schools, timeZone);
  const story = writeNext?.storyId ? essays.storyById.get(writeNext.storyId) : undefined;
  const rows = all ? essays.schoolSummaries : essays.schoolSummaries.slice(0, FIRST_ROWS);
  const hidden = essays.schoolSummaries.length - rows.length;

  return (
    <Page
      title="Home"
      subtitle={`${plural(essays.schools.length, 'school')}, ${plural(prompts, 'prompt')} in ${plural(groups.length, 'group')}, ${plural(drafted, 'essay')} drafted`}
    >
      <div className="mb-8 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section
          aria-label="Write this first"
          className="flex flex-col gap-3 rounded-card border-2 border-marigold bg-white px-6 py-6"
        >
          {writeNext ? (
            <>
              <CardLabel>{anyComplete ? 'WRITE NEXT' : 'WRITE THIS FIRST'}</CardLabel>
              <h2 className="-mt-2 font-serif text-[24px] leading-8 font-semibold">
                {essayTitle(writeNext.group.name)}
              </h2>
              <p className="text-16">
                Covers {plural(writeNext.schoolIds.length, 'school')}, {writeNext.dueFirst} due{' '}
                {formatDeadlineDate(writeNext.firstDeadline!, timeZone)}
              </p>
              {story ? (
                <span className="flex w-fit items-center gap-2 rounded-[22px] bg-subtle py-1.5 pr-3.5 pl-1.5 text-14">
                  <StoryPicture
                    pictureKey={story.pictureKey}
                    pictureUrl={story.pictureUrl}
                    tint={story.pictureTint}
                    size={22}
                  />
                  {story.title}
                </span>
              ) : (
                <TextLink
                  to={`/stories-by-school?column=${writeNext.group.id}`}
                  className="text-14"
                >
                  Pick a story for it
                </TextLink>
              )}
              <Button
                className="mt-1 w-fit"
                onClick={() => navigate(essayPath(writeNext.group.id))}
              >
                {writeNext.status === 'not-started' ? 'Start writing' : 'Continue writing'}
              </Button>
            </>
          ) : groups.length ? (
            <>
              <CardLabel>ALL ESSAYS COMPLETE</CardLabel>
              <p className="text-16">Every essay is marked complete.</p>
              <TextLink to="/essays" className="text-14">
                See your essays
              </TextLink>
            </>
          ) : (
            <>
              <CardLabel>NO ESSAYS YET</CardLabel>
              <p className="text-16">Group your prompts to get essays to write.</p>
              <TextLink to="/settings/setup/prompt-groups" className="text-14">
                Open Prompt groups
              </TextLink>
            </>
          )}
        </section>

        <section
          aria-label="Next deadline"
          className="flex flex-col gap-2 rounded-card border border-border bg-white px-5 py-5"
        >
          <CardLabel>NEXT DEADLINE</CardLabel>
          {next ? (
            <>
              <p className="-mt-2 font-serif text-[24px] leading-8 font-semibold">
                {daysLeftLabel(daysUntil(next.deadlineAt, timeZone))}
              </p>
              <p className="text-16">
                {next.day}: {next.schools.map((s) => s.shortName).join(', ')}
              </p>
              <p className="flex gap-2 text-14 text-muted-strong">
                <IconClock size={18} className="mt-px shrink-0" />
                Closes {formatDeadlineFull(next.deadlineAt, timeZone, city)}.
              </p>
              {next.then && <p className="mt-1 text-12 text-muted">Then: {next.then}</p>}
            </>
          ) : (
            <p className="text-14 text-muted">
              {essays.schools.length ? 'No deadlines ahead.' : 'No schools yet.'}
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="apps-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="apps-heading" className="text-18 font-semibold">
            My applications
          </h2>
          <span className="text-14 text-muted">Sorted by deadline</span>
        </div>
        {rows.length === 0 ? (
          <p className="rounded-card border border-dashed border-edge bg-white/60 p-6 text-14 text-muted">
            No schools yet. <TextLink to="/settings/setup/schools">Add your schools</TextLink>
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {rows.map(({ school, progress }) => {
              const done = progress.total > 0 && progress.complete === progress.total;
              return (
                <li key={school.id}>
                  <Link
                    to={`/schools/${school.id}`}
                    className="grid min-h-12 grid-cols-[minmax(80px,120px)_110px_1fr_minmax(150px,1fr)_20px] items-center gap-3 rounded-lg border border-border bg-white px-4 py-2.5 text-14 hover:bg-paper"
                  >
                    <span className="truncate font-semibold">{school.shortName}</span>
                    <span className="text-muted-strong">
                      Due {formatDeadlineDate(school.deadlineAt, timeZone)}
                    </span>
                    <SegmentBar progress={progress} />
                    {done ? (
                      <span className="flex items-center gap-1.5 text-green-text">
                        <IconCheckCircle size={16} />
                        {progress.complete} of {progress.total} essays, done
                      </span>
                    ) : (
                      <span className="text-muted-strong">
                        {progress.total === 0
                          ? 'No supplement'
                          : `${progress.drafted} of ${plural(progress.total, 'essay')}`}
                      </span>
                    )}
                    <IconChevronRight size={16} className="text-muted-strong" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setAll(true)}
            className="mt-3 text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
          >
            See all {plural(essays.schoolSummaries.length, 'school')}
          </button>
        )}
      </section>
    </Page>
  );
}
