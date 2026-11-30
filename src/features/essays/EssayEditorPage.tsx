// Written with Claude Code
// Essay editor (BUILD_GUIDE section 15; Figma "Community essay" frames):
// the assigned story and prompts on the left; "Your draft" on the right with
// Paste from / Open in Google Docs, the version tabs and their word limit
// chips, and a sticky bar with the word count, Saving… / Saved just now and
// Mark complete. /essays/main is the main essay's one 650-word draft.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStudentData, useStudentStore } from '@/app/studentStore';
import {
  BottomBar,
  Button,
  EssayStatusChip,
  Page,
  StatusChip,
  ClampedText,
  StoryPicture,
  TextLink,
  toast,
  WordLimitChip,
} from '@/components';
import { cn } from '@/lib/cn';
import { commonAppPrompt } from '@/lib/commonApp';
import {
  anyTabOver,
  essayPath,
  essaySummary,
  essayTitle,
  groupStatus,
  MAIN_ESSAY_ROUTE,
  pasteSummary,
  tabBody,
  tabStatus,
  versionKeyFromSlug,
  type EssayInput,
  type GroupEssay,
  type VersionTab,
} from '@/lib/essayVersions';
import { formatDeadlineDate } from '@/lib/timezone';
import type { Story } from '@/lib/types';
import { wordCount } from '@/lib/wordCount';
import { DocLinkDialog } from './GoogleDocsDialogs';
import { cleanPaste, PASTE_TOAST_MS, PASTE_TOAST_WORDS, placeCaret } from './paste';
import { saveStateLabel, useAutosave } from './useAutosave';
import { useEssays } from './useEssays';

export default function EssayEditorPage() {
  const { groupId, versionKey: slug } = useParams();
  const { ready } = useStudentData();
  const essays = useEssays();

  if (!ready) {
    return (
      <Page title="Essay">
        <p className="text-muted">Loading your essay…</p>
      </Page>
    );
  }

  const isMain = groupId === MAIN_ESSAY_ROUTE;
  const summary = isMain ? null : essays.groups.find((g) => g.group.id === groupId);
  if (!isMain && !summary) {
    return (
      <Page title="Essay not found">
        <p className="mb-4 text-muted">We couldn't find that essay.</p>
        <TextLink to="/essays">← All essays</TextLink>
      </Page>
    );
  }

  const key = isMain ? 'main' : versionKeyFromSlug(slug);
  const tabs = isMain ? essays.main.tabs : summary!.tabs;
  // Old links to a word limit ("/150") open that limit's first school.
  if (key.startsWith('limit:')) {
    const limit = Number(key.slice('limit:'.length));
    const first = tabs.find((t) => t.kind !== 'base' && t.limit === limit);
    if (first) return <Navigate to={essayPath(groupId!, first.key)} replace />;
  }
  const tab = tabs.find((t) => t.key === key);
  if (!tab) {
    return (
      <Page title="Version not found">
        <p className="mb-4 text-muted">That version doesn't exist for this essay.</p>
        <TextLink to={essayPath(isMain ? null : groupId!)}>Open the base draft</TextLink>
      </Page>
    );
  }

  const story = (id: string | null | undefined) => (id ? essays.storyById.get(id) : undefined);
  const overrideFor = (schoolId: string) =>
    essays.overrides.find((o) => o.groupId === groupId && o.schoolId === schoolId);
  const ownSchool = tab.kind === 'own' ? tab.schoolIds[0] : undefined;
  const assigned = isMain
    ? story(essays.main.storyId)
    : story(ownSchool ? overrideFor(ownSchool)?.storyId : summary!.storyId);

  return (
    <EditorView
      // A fresh view per version, so autosave and the text belong to one tab.
      key={`${groupId}:${tab.key}`}
      groupId={isMain ? null : groupId!}
      title={isMain ? 'Main essay' : essayTitle(summary!.group.name)}
      subtitle={
        isMain
          ? mainSubtitle(essays.main.commonAppPrompt, essays.main.readers.length)
          : essaySummary(summary!.essays, (iso) => formatDeadlineDate(iso, essays.timeZone))
      }
      tabs={tabs}
      tab={tab}
      input={essays.input}
      story={assigned}
      storyLabel={
        ownSchool
          ? `${essays.schools.find((s) => s.id === ownSchool)?.shortName ?? 'This school'}'s story`
          : 'Assigned story'
      }
      changeTo={`/stories-by-school?column=${isMain ? 'main' : groupId}`}
      prompts={isMain ? null : summary!.essays}
      mainPrompt={isMain ? essays.main.commonAppPrompt : null}
      mainLimit={essays.main.limit}
    />
  );
}

const mainSubtitle = (prompt: number | null, readers: number) =>
  `${prompt ? `Common App prompt ${prompt}` : 'Common App personal essay'}, read by ${readers} ${
    readers === 1 ? 'school' : 'schools'
  }`;

function EditorView({
  groupId,
  title,
  subtitle,
  tabs,
  tab,
  input,
  story,
  storyLabel,
  changeTo,
  prompts,
  mainPrompt,
  mainLimit,
}: {
  groupId: string | null;
  title: string;
  subtitle: string;
  tabs: VersionTab[];
  tab: VersionTab;
  input: EssayInput;
  story: Story | undefined;
  storyLabel: string;
  changeTo: string;
  prompts: GroupEssay[] | null;
  mainPrompt: number | null;
  mainLimit: number;
}) {
  const navigate = useNavigate();
  const saveDrafts = useStudentStore((s) => s.saveDrafts);
  const initial = tabBody(input, groupId, tab);
  const [text, setText] = useState(initial.body);
  const [touched, setTouched] = useState(false);
  // A school tab opened for the first time starts as a saved copy of the base.
  const [copiedOnOpen] = useState(initial.copiedFromBase);
  const [linkOpen, setLinkOpen] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (tab.kind === 'school' && !initial.saved && initial.body)
      void saveDrafts([{ groupId, versionKey: tab.key, patch: { body: initial.body } }]);
    // Only on first open of this version.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveBody = (body: string) =>
    saveDrafts([{ groupId, versionKey: tab.key, patch: { body } }]);
  const autosave = useAutosave(saveBody);

  const edit = (body: string) => {
    setText(body);
    setTouched(true);
    autosave.change(body);
  };

  // The live text of this tab counts for its chip and for Mark complete.
  const live: Pick<EssayInput, 'drafts'> = {
    drafts: [
      ...input.drafts.filter((d) => !(d.groupId === groupId && d.versionKey === tab.key)),
      {
        groupId,
        versionKey: tab.key,
        body: text,
        complete:
          input.drafts.find((d) => d.groupId === groupId && d.versionKey === tab.key)?.complete ??
          false,
        googleDocUrl: null,
      },
    ],
  };
  const liveInput = live;

  const count = wordCount(text);
  const over = anyTabOver(liveInput, groupId, tabs);
  const status = groupStatus(liveInput, groupId, tabs);
  const allEmpty = tabs.every((t) => wordCount(tabBody(liveInput, groupId, t).body) === 0);
  const docUrl =
    input.drafts.find((d) => d.groupId === groupId && d.versionKey === tab.key)?.googleDocUrl ??
    null;
  // The versions a paste here is counted against: every school from the base, else this one.
  const pasteVersions = (tab.kind === 'base' ? tabs.filter((t) => t.limit) : [tab]).map((t) => ({
    label: t.short,
    limit: t.limit!,
  }));

  const onPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = cleanPaste(e);
    if (!pasted) return;
    const before = text;
    edit(pasted.value);
    placeCaret(textRef.current, pasted.caret);
    if (wordCount(pasted.inserted) <= PASTE_TOAST_WORDS) return;
    toast(pasteSummary(wordCount(pasted.value), pasteVersions), {
      durationMs: PASTE_TOAST_MS,
      onUndo: () => {
        if (mounted.current) edit(before);
        else void saveDrafts([{ groupId, versionKey: tab.key, patch: { body: before } }]);
      },
    });
  };

  // Grow the text area with its text.
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);

  const footnote = (() => {
    const saving = saveStateLabel(autosave.state);
    if (saving) return saving;
    if (copiedOnOpen && !touched) return 'Copied from base';
    if (!text.trim()) return 'No draft yet';
    return null;
  })();

  const markComplete = async (complete: boolean) => {
    await autosave.flush();
    // Every version is saved with its current text, so school tabs never
    // opened yet get their own copy of the base.
    const ok = await saveDrafts(
      tabs.map((t) => ({
        groupId,
        versionKey: t.key,
        patch: { body: t.key === tab.key ? text : tabBody(liveInput, groupId, t).body, complete },
      })),
    );
    if (ok && complete) navigate('/essays');
  };

  const copyFromBase = () => {
    const base = tabBody(input, groupId, tabs[0]!).body;
    edit(base);
  };

  const nameOf = (id: string) =>
    prompts?.find((p) => p.school.id === id)?.school.shortName ?? 'This school';
  const versionNote =
    tab.kind === 'school' || tab.kind === 'own'
      ? `Only ${listNames(tab.schoolIds.map(nameOf))} see${
          tab.schoolIds.length === 1 ? 's' : ''
        } this version.`
      : null;

  return (
    <Page
      title={title}
      heading={
        <span className="flex flex-wrap items-center gap-4">
          {title}
          <EssayStatusChip status={status} />
        </span>
      }
      subtitle={subtitle}
      back={
        <TextLink to="/essays" className="text-14">
          ← All essays
        </TextLink>
      }
      className="pt-9"
      bottomBar={
        <BottomBar>
          <div className="flex w-full gap-6">
            <div aria-hidden="true" className="hidden w-80 shrink-0 lg:block" />
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <div className="flex justify-between text-14 text-muted" aria-live="polite">
                <span>
                  {count}
                  {tab.limit ? ` / ${tab.limit}` : ''}{' '}
                  {count === 1 && !tab.limit ? 'word' : 'words'}
                </span>
                {footnote && <span>{footnote}</span>}
              </div>
              <div className="flex items-center gap-3">
                {status === 'complete' ? (
                  <Button variant="secondary" onClick={() => void markComplete(false)}>
                    Mark not complete
                  </Button>
                ) : (
                  <Button disabled={over || allEmpty} onClick={() => void markComplete(true)}>
                    Mark complete
                  </Button>
                )}
                {over && (
                  <span className="text-13 text-muted">Cut every version to its limit first.</span>
                )}
              </div>
            </div>
          </div>
        </BottomBar>
      }
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="flex w-full shrink-0 flex-col gap-5 lg:w-80">
          <section className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4">
            <div className="flex items-center justify-between text-14 font-semibold">
              <h2>{storyLabel}</h2>
              <TextLink to={changeTo} className="text-14">
                Change
              </TextLink>
            </div>
            {story ? (
              <div className="flex items-center gap-2.5 rounded-[22px] bg-subtle py-2 pr-3.5 pl-2 text-14">
                <StoryPicture
                  pictureKey={story.pictureKey}
                  pictureUrl={story.pictureUrl}
                  tint={story.pictureTint}
                  size={28}
                />
                <span>{story.title}</span>
              </div>
            ) : (
              <p className="rounded-[22px] border border-dashed border-edge px-3.5 py-2 text-14 text-muted">
                No story yet
              </p>
            )}
          </section>

          {prompts ? (
            <PromptList prompts={prompts} highlight={tab.schoolIds} />
          ) : (
            <section className="flex flex-col gap-3">
              <h2 className="text-18 font-semibold">Common App prompt</h2>
              <div className="rounded-lg border border-border bg-white px-3 py-2.5">
                <p className="text-12 text-muted-strong">
                  {mainPrompt ? `Prompt ${mainPrompt}, ` : ''}
                  {mainLimit} words
                </p>
                <p className="text-14">
                  {commonAppPrompt(mainPrompt)?.text ?? 'No prompt chosen yet.'}
                </p>
              </div>
              <TextLink to="/settings/setup/main-essay" className="text-14">
                Change prompt
              </TextLink>
            </section>
          )}
        </aside>

        <section
          aria-label="Your draft"
          className="min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-white shadow-[0_2px_4px_rgb(0_0_0/0.03)]"
        >
          <div className="flex flex-col gap-3 border-b border-border px-6 pt-4 pb-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <h2 className="flex-1 text-16 font-semibold">Your draft</h2>
              {docUrl ? (
                <span className="flex items-center gap-3">
                  <a
                    href={docUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-hit items-center text-13 font-semibold text-teal hover:text-teal-dark hover:underline"
                  >
                    Open in Google Docs
                  </a>
                  <LinkButton onClick={() => setLinkOpen(true)} muted>
                    Change link
                  </LinkButton>
                </span>
              ) : (
                <LinkButton onClick={() => setLinkOpen(true)}>Open in Google Docs</LinkButton>
              )}
            </div>
            <VersionTabs
              tabs={tabs}
              active={tab}
              groupId={groupId}
              input={liveInput}
              liveCount={count}
            />
          </div>

          {versionNote && (
            <div className="flex flex-wrap items-center gap-3 bg-teal-tint px-6 py-2.5 text-13">
              <p className="flex-1 text-teal-dark">{versionNote}</p>
              {tab.kind === 'school' && (
                <LinkButton onClick={copyFromBase}>Copy from base again</LinkButton>
              )}
            </div>
          )}
          {tab.prompts.length > 0 && (
            <div className="flex flex-col gap-2 border-b border-border px-6 py-3">
              {tab.prompts.map((p, i) => (
                <div key={i} className="text-14">
                  <p className="text-12 text-muted-strong">
                    {nameOf(tab.schoolIds[0]!)} asks, {p.wordLimit} words
                  </p>
                  <ClampedText text={p.text} className="text-ink" />
                </div>
              ))}
            </div>
          )}

          <div className="p-6">
            <label htmlFor="draft-text" className="sr-only">
              {tab.label}
            </label>
            <textarea
              id="draft-text"
              ref={textRef}
              value={text}
              onChange={(e) => edit(e.target.value)}
              onPaste={onPaste}
              placeholder="Start writing here…"
              rows={text ? 6 : 1}
              className="block w-full resize-none overflow-hidden bg-transparent font-serif text-draft text-ink outline-none placeholder:text-muted"
            />
          </div>
        </section>
      </div>

      <DocLinkDialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        current={docUrl}
        versionLabel={tab.kind === 'base' ? 'the base draft' : tab.label}
        onSave={(url) =>
          void saveDrafts([
            {
              groupId,
              versionKey: tab.key,
              patch: { googleDocUrl: url, body: text },
            },
          ])
        }
      />
    </Page>
  );
}

const listNames = (names: string[]) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

function LinkButton({
  children,
  onClick,
  muted = false,
}: {
  children: string;
  onClick: () => void;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex min-h-hit items-center text-13 font-semibold hover:underline',
        muted ? 'text-muted hover:text-ink' : 'text-teal hover:text-teal-dark',
      )}
    >
      {children}
    </button>
  );
}

function VersionTabs({
  tabs,
  active,
  groupId,
  input,
  liveCount,
}: {
  tabs: VersionTab[];
  active: VersionTab;
  groupId: string | null;
  input: Pick<EssayInput, 'drafts'>;
  liveCount: number;
}) {
  const activeRef = useRef<HTMLAnchorElement>(null);
  // With many limits the strip scrolls; keep the open version in view.
  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, []);
  return (
    <nav aria-label="Versions" className="-mx-2 flex gap-2 overflow-x-auto">
      {tabs.map((t) => {
        const isActive = t.key === active.key;
        const count = isActive ? liveCount : wordCount(tabBody(input, groupId, t).body);
        const status = tabStatus(input, groupId, t);
        return (
          <Link
            key={t.key}
            to={essayPath(groupId, t.key)}
            replace
            ref={isActive ? activeRef : undefined}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex shrink-0 flex-col items-start gap-1.5 px-4 py-2.5 text-14 whitespace-nowrap',
              isActive
                ? 'border-b-2 border-teal font-semibold text-teal'
                : 'border-b border-border text-muted-strong hover:bg-paper hover:text-ink',
            )}
          >
            {t.label}
            {count === 0 ? (
              <StatusChip>{t.limit ? `${t.limit} max` : 'Empty'}</StatusChip>
            ) : status ? (
              <WordLimitChip status={status} />
            ) : (
              <StatusChip>
                {count} {count === 1 ? 'word' : 'words'}
              </StatusChip>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function PromptList({ prompts, highlight }: { prompts: GroupEssay[]; highlight: string[] }) {
  const [all, setAll] = useState(false);
  // The schools that read this version come first.
  const sorted = highlight.length
    ? [
        ...prompts.filter((p) => highlight.includes(p.school.id)),
        ...prompts.filter((p) => !highlight.includes(p.school.id)),
      ]
    : prompts;
  const shown = all ? sorted : sorted.slice(0, 2);
  const more = sorted.length - shown.length;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-18 font-semibold">School prompts ({prompts.length})</h2>
      <ul className="flex flex-col gap-3">
        {shown.map((p) => (
          <li
            key={p.promptId}
            className={cn(
              'rounded-lg border bg-white px-3 py-2.5',
              highlight.includes(p.school.id) ? 'border-teal' : 'border-border',
            )}
          >
            <p className="text-12 text-muted-strong">
              <Link to={`/schools/${p.school.id}`} className="hover:underline">
                {p.school.shortName}
              </Link>
              , {p.wordLimit} words
            </p>
            <ClampedText text={p.text} className="text-14" />
          </li>
        ))}
      </ul>
      {(more > 0 || all) && sorted.length > 2 && (
        <LinkButton onClick={() => setAll(!all)}>
          {all ? 'Show fewer prompts' : `Review ${more} more ${more === 1 ? 'prompt' : 'prompts'}`}
        </LinkButton>
      )}
    </section>
  );
}
