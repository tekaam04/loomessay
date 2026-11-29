// Written with Claude Code
// Essay group pop-up (BUILD_GUIDE section 15): opened from a card on
// /essays, kept in the URL as ?group=<groupId> so back and reload keep it.
// It lists every essay in the group by version ("150 words: Penn, Rice"),
// each with its prompt, limit, deadline, version, chip and status, and Edit
// opens that version in the editor. Short answers are edited right here, and
// the main essay lists the schools that read it and the ones that don't.
import { useState, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudentStore } from '@/app/studentStore';
import {
  Button,
  Dialog,
  EssayStatusChip,
  StoryPicture,
  TextLink,
  WordLimitChip,
} from '@/components';
import { cn } from '@/lib/cn';
import { commonAppPrompt } from '@/lib/commonApp';
import {
  essayPath,
  essayRowsByVersion,
  essayTitle,
  shortAnswerKey,
  type EssayRow,
} from '@/lib/essayVersions';
import { formatDeadlineDate, formatDeadlineFull } from '@/lib/timezone';
import type { Story } from '@/lib/types';
import { wordCount } from '@/lib/wordCount';
import { saveStateLabel, useAutosave } from './useAutosave';
import type { GroupSummary, MainSummary } from './useEssays';
import { useEssays } from './useEssays';

type Essays = ReturnType<typeof useEssays>;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function StoryLine({ story, changeTo }: { story: Story | undefined; changeTo: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {story ? (
        <span className="flex items-center gap-2 rounded-[22px] bg-subtle py-1.5 pr-3.5 pl-1.5 text-14">
          <StoryPicture pictureKey={story.pictureKey} pictureUrl={story.pictureUrl} size={24} />
          {story.title}
        </span>
      ) : (
        <span className="rounded-[22px] border border-dashed border-edge px-3 py-1.5 text-14 text-muted">
          No story yet
        </span>
      )}
      <TextLink to={changeTo} className="text-14">
        Change
      </TextLink>
    </div>
  );
}

export function EssayGroupDialog({
  summary,
  essays,
  onClose,
}: {
  summary: GroupSummary;
  essays: Essays;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { group } = summary;
  const story = summary.storyId ? essays.storyById.get(summary.storyId) : undefined;
  const nSchools = summary.schoolIds.length;
  const head = `${plural(summary.essays.length, 'essay')} for ${plural(nSchools, 'school')}`;

  if (!group.needsStory) {
    return (
      <Dialog open onClose={onClose} title={group.name} size="wide">
        <p className="mb-4 text-14 text-muted">{head}. No story needed: each answer is its own.</p>
        <ul className="flex flex-col gap-4">
          {summary.essays.map((e) => (
            <ShortAnswer key={e.promptId} groupId={group.id} essay={e} timeZone={essays.timeZone} />
          ))}
        </ul>
      </Dialog>
    );
  }

  const versions = essayRowsByVersion(essays.input, group);
  return (
    <Dialog
      open
      onClose={onClose}
      title={essayTitle(group.name)}
      size="wide"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => navigate(essayPath(group.id))}>Open editor</Button>
        </>
      }
    >
      <div className="mb-5 flex flex-col gap-2">
        <StoryLine story={story} changeTo={`/stories-by-school?column=${group.id}`} />
        <p className="text-14 text-muted">{head}</p>
      </div>
      <div className="flex flex-col gap-5">
        {versions.map(({ tab, rows }) => (
          <section key={tab.key} aria-label={tab.label}>
            <div className="mb-2 flex items-center gap-3">
              <h3 className="flex-1 text-14 font-semibold">
                {tab.kind === 'school'
                  ? `${rows[0]!.school.shortName} (own story)`
                  : `${tab.limit} words: ${[...new Set(rows.map((r) => r.school.shortName))].join(', ')}`}
              </h3>
              <TextLink to={essayPath(group.id, tab.key)} className="text-13">
                Edit
              </TextLink>
            </div>
            <ul className="flex flex-col gap-2">
              {rows.map((r) => (
                <EssayRowItem
                  key={r.promptId}
                  row={r}
                  groupId={group.id}
                  timeZone={essays.timeZone}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Dialog>
  );
}

function EssayRowItem({
  row,
  groupId,
  timeZone,
}: {
  row: EssayRow;
  groupId: string;
  timeZone: string;
}) {
  const navigate = useNavigate();
  const [more, setMore] = useState(false);
  const to = essayPath(groupId, row.versionKey);
  const onKey = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === 'Enter' && e.target === e.currentTarget) navigate(to);
  };
  return (
    <li
      tabIndex={0}
      onKeyDown={onKey}
      aria-label={`${row.school.shortName}, ${row.wordLimit} words`}
      className="rounded-lg border border-border bg-white px-3.5 py-3 outline-none hover:bg-paper focus-visible:ring-2 focus-visible:ring-teal"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link to={`/schools/${row.school.id}`} className="text-14 font-semibold hover:underline">
          {row.school.shortName}
        </Link>
        <span className="text-12 text-muted">
          {row.wordLimit} words, due {formatDeadlineDate(row.school.deadlineAt, timeZone)}
        </span>
        <span className="ml-auto flex items-center gap-2">
          <WordLimitChip status={row.limitStatus} />
          <EssayStatusChip status={row.status} />
        </span>
      </div>
      <p className={cn('mt-1.5 text-13 text-muted-strong', !more && 'line-clamp-2')}>{row.text}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 text-12 text-muted">
        <span title={formatDeadlineFull(row.school.deadlineAt, timeZone)}>
          Uses the {row.versionLabel === 'Own story' ? 'own story draft' : row.versionLabel}
        </span>
        {row.text.length > 110 && (
          <button
            type="button"
            onClick={() => setMore(!more)}
            className="font-semibold text-teal hover:underline"
          >
            {more ? 'Show less' : 'Show more'}
          </button>
        )}
        <TextLink to={to} className="ml-auto text-13">
          Edit
        </TextLink>
      </div>
    </li>
  );
}

/** One short answer, edited in place with its own autosave. */
function ShortAnswer({
  groupId,
  essay,
  timeZone,
}: {
  groupId: string;
  essay: GroupSummary['essays'][number];
  timeZone: string;
}) {
  const key = shortAnswerKey(essay.promptId);
  const saveDrafts = useStudentStore((s) => s.saveDrafts);
  const saved = useStudentStore(
    (s) => s.drafts.find((d) => d.groupId === groupId && d.versionKey === key)?.body ?? '',
  );
  const [text, setText] = useState(saved);
  const autosave = useAutosave((body) =>
    saveDrafts([{ groupId, versionKey: key, patch: { body } }]),
  );
  const count = wordCount(text);
  const id = `short-${essay.promptId}`;
  return (
    <li className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-13">
        <span className="font-semibold">{essay.school.shortName}</span>
        <span className="text-muted">
          , {essay.wordLimit} words, due {formatDeadlineDate(essay.school.deadlineAt, timeZone)}
        </span>
        <span className="block text-muted-strong">{essay.text}</span>
      </label>
      <textarea
        id={id}
        value={text}
        rows={2}
        onChange={(e) => {
          setText(e.target.value);
          autosave.change(e.target.value);
        }}
        className="w-full resize-y rounded-lg border border-muted bg-white px-3 py-2 font-serif text-14 leading-6 outline-none focus:border-2 focus:border-teal focus:px-[11px] focus:py-[7px]"
      />
      <div className="flex items-center gap-2 text-12 text-muted" aria-live="polite">
        <span>
          {count} / {essay.wordLimit} words
        </span>
        {count > 0 && <WordLimitChip count={count} limit={essay.wordLimit} />}
        <span className="ml-auto">{saveStateLabel(autosave.state)}</span>
      </div>
    </li>
  );
}

export function MainEssayDialog({
  main,
  essays,
  onClose,
}: {
  main: MainSummary;
  essays: Essays;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const story = main.storyId ? essays.storyById.get(main.storyId) : undefined;
  const prompt = commonAppPrompt(main.commonAppPrompt);
  return (
    <Dialog
      open
      onClose={onClose}
      title="Main essay"
      size="wide"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => navigate(essayPath(null, 'main'))}>Open editor</Button>
        </>
      }
    >
      <div className="mb-5 flex flex-col gap-2">
        <StoryLine story={story} changeTo="/stories-by-school?column=main" />
        <p className="text-14 text-muted">
          {prompt ? `Common App prompt ${prompt.number}` : 'Common App personal essay'},{' '}
          {main.limit} words, {plural(main.readers.length, 'school')}
        </p>
      </div>
      <section aria-label="Schools that read it" className="mb-5">
        <h3 className="mb-2 text-14 font-semibold">
          Read by {plural(main.readers.length, 'school')}
        </h3>
        <ul className="flex flex-wrap gap-1.5">
          {main.readers.map((s) => (
            <li key={s.id}>
              <Link
                to={`/schools/${s.id}`}
                className="inline-flex rounded-xl bg-subtle px-2.5 py-1 text-13 hover:underline"
              >
                {s.shortName}, due {formatDeadlineDate(s.deadlineAt, essays.timeZone)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {main.notReading.length > 0 && (
        <section aria-label="Not reading it">
          <h3 className="mb-2 text-14 font-semibold">Not reading it</h3>
          <ul className="flex flex-col gap-1 text-14">
            {main.notReading.map(({ school, reason }) => (
              <li key={school.id}>
                <Link to={`/schools/${school.id}`} className="hover:underline">
                  {school.shortName}
                </Link>{' '}
                <span className="text-muted">({reason})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Dialog>
  );
}
