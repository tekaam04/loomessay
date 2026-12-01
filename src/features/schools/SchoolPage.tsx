// Written with Claude Code
// A school page (Figma "Penn (school page)"): what this school learns about
// the student (the School view card, main essay included) and each of its
// prompts with its group, limit, words written, status and story. Each prompt
// opens the version of the essay that school reads.
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStudentData, useStudentStore } from '@/app/studentStore';
import { BottomBar, Button, EssayStatusChip, Page, StoryPicture, TextLink } from '@/components';
import { commonAppPrompt } from '@/lib/commonApp';
import { essayPath, groupEssays, shortAnswerKey, tabBody, versionTabs } from '@/lib/essayVersions';
import { buildSchoolView } from '@/lib/schoolView';
import { formatDeadlineFull } from '@/lib/timezone';
import type { Story } from '@/lib/types';
import { wordCount } from '@/lib/wordCount';
import { SchoolViewCard } from '@/features/grid/SchoolViewCard';
import { useGrid } from '@/features/grid/useGrid';
import { useEssays } from '@/features/essays/useEssays';
import { RoundPicker } from './RoundPicker';

function StoryPill({ story }: { story: Story | undefined }) {
  if (!story) return <span className="text-13 text-muted">No story yet</span>;
  return (
    <span className="flex w-fit items-center gap-2 rounded-[22px] bg-subtle py-1.5 pr-3.5 pl-1.5 text-14">
      <StoryPicture
        pictureKey={story.pictureKey}
        pictureUrl={story.pictureUrl}
        tint={story.pictureTint}
        size={22}
      />
      {story.title}
    </span>
  );
}

export default function SchoolPage() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const essays = useEssays();
  const { grid, stories } = useGrid();
  const row = useStudentStore((s) => s.list.find((x) => x.schoolId === schoolId));

  if (!ready) {
    return (
      <Page title="School">
        <p className="text-muted">Loading…</p>
      </Page>
    );
  }
  const summary = essays.schoolSummaries.find((s) => s.school.id === schoolId);
  if (!summary) {
    return (
      <Page title="School not found">
        <p className="mb-4 text-muted">That school isn't on your list.</p>
        <TextLink to="/schools">All schools</TextLink>
      </Page>
    );
  }

  const { school } = summary;
  const view = buildSchoolView(grid, school.id, stories);
  const { input, main } = essays;
  const storyOf = (id: string | null | undefined) => (id ? essays.storyById.get(id) : undefined);
  const mainStatus = main.status;
  const n = view.essayCount;

  return (
    <Page
      title={school.shortName}
      heading={`What ${school.shortName} sees`}
      subtitle={`${school.shortName} reads ${n} of your ${n === 1 ? 'essay' : 'essays'}. ${
        school.deadlineAt
          ? `Closes ${formatDeadlineFull(school.deadlineAt, essays.timeZone, essays.city)}.`
          : 'No date yet for your round.'
      }`}
      back={
        <nav
          aria-label="Breadcrumb"
          className="text-12 font-semibold tracking-label text-muted-strong"
        >
          <Link to="/schools" className="hover:underline">
            SCHOOLS
          </Link>{' '}
          / {school.shortName.toUpperCase()}
        </nav>
      }
      actions={
        <div className="flex flex-col items-end gap-2">
          <RoundPicker school={school} row={row} timeZone={essays.timeZone} />
          <TextLink to={`/stories-by-school?view=${school.id}`} className="text-14">
            View as {school.shortName} in Stories by school
          </TextLink>
        </div>
      }
      bottomBar={
        <BottomBar>
          <Button variant="secondary" onClick={() => navigate('/schools')}>
            Back to schools
          </Button>
        </BottomBar>
      }
    >
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <SchoolViewCard schoolName={school.shortName} view={view} />
        </div>
        <section aria-labelledby="prompts-heading" className="flex flex-col gap-3">
          <h2 id="prompts-heading" className="text-18 font-semibold">
            {school.shortName}'s prompts ({summary.prompts.length + (summary.readsMain ? 1 : 0)})
          </h2>
          <ul className="flex flex-col gap-3">
            {summary.readsMain && (
              <li>
                <Link
                  to={essayPath(null, 'main')}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-white px-4 py-3.5 hover:bg-paper"
                >
                  <span className="flex items-start gap-3">
                    <span className="flex-1 text-14 font-semibold">
                      Main essay, {main.limit} words
                      {writtenNote(input.drafts.find((d) => d.groupId === null)?.body)}
                    </span>
                    <EssayStatusChip status={mainStatus} />
                  </span>
                  <span className="line-clamp-2 text-14 text-muted-strong">
                    {commonAppPrompt(main.commonAppPrompt)?.text ?? 'Common App personal essay'}
                  </span>
                  <StoryPill story={storyOf(main.storyId)} />
                </Link>
              </li>
            )}
            {summary.prompts.map(({ prompt, group, status }) => {
              if (!group) {
                return (
                  <li
                    key={prompt.id}
                    className="flex flex-col gap-2 rounded-xl border border-dashed border-edge bg-white px-4 py-3.5"
                  >
                    <span className="text-14 font-semibold">
                      Not grouped, {prompt.wordLimit} words
                    </span>
                    <span className="line-clamp-2 text-14 text-muted-strong">{prompt.text}</span>
                    <TextLink to="/settings/setup/prompt-groups" className="text-13">
                      Group it in Prompt groups
                    </TextLink>
                  </li>
                );
              }
              const essay = groupEssays(input, group.id).find((e) => e.promptId === prompt.id);
              const tab = versionTabs(input, group.id).find((t) => t.key === essay?.versionKey);
              const body = group.needsStory
                ? tab
                  ? tabBody(input, group.id, tab).body
                  : ''
                : (input.drafts.find(
                    (d) => d.groupId === group.id && d.versionKey === shortAnswerKey(prompt.id),
                  )?.body ?? '');
              const override = essays.overrides.find(
                (o) => o.groupId === group.id && o.schoolId === school.id,
              );
              const story = storyOf(
                override?.storyId ?? essays.groups.find((g) => g.group.id === group.id)?.storyId,
              );
              const to = group.needsStory
                ? essayPath(group.id, essay?.versionKey)
                : `/essays?group=${group.id}`;
              return (
                <li key={prompt.id}>
                  <Link
                    to={to}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-white px-4 py-3.5 hover:bg-paper"
                  >
                    <span className="flex items-start gap-3">
                      <span className="flex-1 text-14 font-semibold">
                        {group.name}, {prompt.wordLimit} words{writtenNote(body)}
                      </span>
                      <EssayStatusChip status={status} />
                    </span>
                    <span className="line-clamp-2 text-14 text-muted-strong">{prompt.text}</span>
                    {group.needsStory && <StoryPill story={story} />}
                  </Link>
                </li>
              );
            })}
          </ul>
          {summary.prompts.length === 0 && !summary.readsMain && (
            <p className="text-14 text-muted">No essays for {school.shortName}.</p>
          )}
        </section>
      </div>
    </Page>
  );
}

const writtenNote = (body: string | undefined) => {
  const n = wordCount(body ?? '');
  return n > 0 ? ` (${n} written)` : '';
};
