// Written with Claude Code
// Essay editor shell (BUILD_GUIDE section 15): story, prompts, version tabs and
// the word limit chip. Editing, autosave and Google Docs come in Step 7.
import { NavLink, useParams } from 'react-router-dom';
import {
  BottomBar,
  Button,
  Card,
  Page,
  Placeholder,
  StoryPicture,
  TextLink,
  WordLimitChip,
} from '@/components';
import { cn } from '@/lib/cn';
import { roughWordCount, versionTabs } from '@/lib/essays';
import {
  demoDrafts,
  demoGroupStory,
  groupById,
  promptsInGroup,
  schoolById,
  storyById,
} from '@/lib/mock';
import { wordLimitStatus } from '@/lib/wordLimit';

export default function EssayEditorPage() {
  const { groupId, versionKey = 'base' } = useParams();
  const group = groupById(groupId);

  if (!group) {
    return (
      <Page title="Essay not found">
        <p className="mb-4 text-muted">We couldn't find that essay.</p>
        <TextLink to="/essays">← All essays</TextLink>
      </Page>
    );
  }

  const tabs = versionTabs(group.id);
  const tab = tabs.find((t) => t.key === versionKey);
  const story = storyById(demoGroupStory[group.id]);
  const draft = demoDrafts.find((d) => d.groupId === group.id && d.versionKey === versionKey);
  const count = roughWordCount(draft?.body ?? '');
  const anyCut = tabs.some((t) => {
    const d = demoDrafts.find((x) => x.groupId === group.id && x.versionKey === t.key);
    return t.limit > 0 && wordLimitStatus(roughWordCount(d?.body ?? ''), t.limit).kind === 'cut';
  });

  return (
    <Page
      title={group.name}
      heading={group.name}
      actions={<TextLink to="/essays">← All essays</TextLink>}
      bottomBar={
        <BottomBar status={`${count} words. Saved just now`}>
          <Button disabled={anyCut || !draft?.body}>Mark complete</Button>
        </BottomBar>
      }
    >
      <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-6">
        <div className="flex flex-col gap-4">
          <Card>
            <p className="mb-2 text-12 font-semibold text-muted">STORY</p>
            {story ? (
              <div className="flex items-center gap-3">
                <StoryPicture pictureKey={story.pictureKey} />
                <span className="font-semibold">{story.title}</span>
              </div>
            ) : (
              <p className="text-muted">No story yet.</p>
            )}
            <TextLink to="/stories-by-school" className="mt-3 inline-block text-13">
              Change
            </TextLink>
          </Card>
          <Card>
            <p className="mb-2 text-12 font-semibold text-muted">PROMPTS</p>
            <ul className="flex flex-col gap-3 text-13">
              {promptsInGroup(group.id).map((p) => (
                <li key={p.id}>
                  <span className="font-semibold">
                    {schoolById(p.schoolId)?.shortName}, {p.wordLimit} words
                  </span>
                  <p className="text-muted-strong">{p.text}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div>
          <h2 className="mb-3 font-serif text-title-sm font-semibold">Your draft</h2>
          <nav aria-label="Versions" className="mb-4 flex flex-wrap gap-1 border-b border-border">
            {tabs.map((t) => (
              <NavLink
                key={t.key}
                end
                to={
                  t.key === 'base'
                    ? `/essays/${group.id}`
                    : `/essays/${group.id}/${encodeURIComponent(t.key)}`
                }
                className={({ isActive }) =>
                  cn(
                    '-mb-px min-h-hit border-b-2 px-3 py-2.5 text-13 font-semibold',
                    isActive
                      ? 'border-teal text-teal-dark'
                      : 'border-transparent text-muted hover:text-ink',
                  )
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>
          {!tab ? (
            <Placeholder>That version doesn't exist for this essay.</Placeholder>
          ) : (
            <>
              <div className="mb-3 flex items-center gap-3 text-13 text-muted">
                {tab.limit > 0 && <WordLimitChip count={count} limit={tab.limit} />}
                {tab.schoolIds.length > 0 && (
                  <span>
                    Only {tab.schoolIds.map((id) => schoolById(id)?.shortName).join(', ')} see this
                    version.
                  </span>
                )}
              </div>
              <div className="min-h-64 rounded-xl border border-border bg-white p-6 font-serif text-draft whitespace-pre-wrap">
                {draft?.body || <span className="text-muted">Not started.</span>}
              </div>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
