// Written with Claude Code
// Prompt groups, By school view (BUILD_GUIDE section 11, Figma "Prompt groups
// (by school)"): a white box per school in deadline order ("+ N more schools"
// shows the rest), listing its prompts as rows in their group's color with the
// word limit. Main essay schools start with "Main essay, 650 words" (dark
// outline, story picture). Own-application and taken-out schools show a dashed
// "+ Add {School}'s own essay" row that opens the side panel. A school Loom has
// no prompts for (or one the student added) opens the school's prompts dialog.
// Hovering a row shows the full prompt; clicking it opens the full prompt in a
// popover with "Show in By essay", which switches views and highlights the card.
import { useState } from 'react';
import { GroupDot, StoryPicture, groupClasses } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { promptsLabel } from '@/lib/promptCounts';
import { useUserStore } from '@/app/userStore';
import { cn } from '@/lib/cn';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import { mainEssayStatus } from '@/lib/mainEssay';
import { formatDeadlineDate } from '@/lib/timezone';
import { SchoolDialog, type SchoolDialogMode } from '@/features/schools/SchoolDialog';
import { OwnEssayPanel } from './OwnEssayPanel';
import { PromptPopover } from './PromptPopover';
import type { PromptGroupsData } from './usePromptGroups';

const SHOWN = 8;
const row =
  'flex min-h-9 w-full items-center gap-2 rounded-lg border px-2.5 text-left text-13 font-semibold text-ink';

export function BySchoolView({
  data,
  onOpenPrompt,
}: {
  data: PromptGroupsData;
  onOpenPrompt: (promptId: string) => void;
}) {
  const userId = useUserStore((s) => s.userId);
  const timeZone = useUserStore((s) => s.profile?.timeZone ?? 'America/New_York');
  const list = useStudentStore((s) => s.list);
  const mainEssay = useStudentStore((s) => s.mainEssay);
  const stories = useStudentStore((s) => s.stories);
  const [dialog, setDialog] = useState<SchoolDialogMode | null>(null);
  const [ownFor, setOwnFor] = useState<{ id: string; shortName: string } | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [full, setFull] = useState<{
    anchor: HTMLElement;
    promptId: string;
    school: string;
  } | null>(null);
  const fullPrompt = full ? data.cards.get(full.promptId) : undefined;

  const { schools, groups, placements } = data;
  const mainStory = stories.find((s) => s.id === mainEssay?.storyId);
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const placementOf = new Map(placements.map((p) => [p.promptId, p]));
  const shown = showAll ? schools : schools.slice(0, SHOWN);

  return (
    <>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
        {shown.map((s) => {
          const main = mainEssayStatus(s, list);
          const own = !!userId && s.addedBy === userId;
          const schoolPrompts = data.promptsBySchool.get(s.id) ?? [];
          const noSupplement = list.find((x) => x.schoolId === s.id)?.noSupplement ?? false;
          const needsPrompts = schoolPrompts.length === 0 && !noSupplement;
          const dialogMode: SchoolDialogMode | null = own
            ? { kind: 'edit', schoolId: s.id }
            : s.needsStudentPrompts
              ? { kind: 'prompts', schoolId: s.id }
              : null;
          const details = [
            `Due ${formatDeadlineDate(s.deadlineAt, timeZone)}`,
            promptsLabel(schoolPrompts.length),
            main === 'own'
              ? 'own application'
              : main === 'taken-out'
                ? 'taken out of the main essay'
                : null,
          ].filter(Boolean);

          return (
            <section
              key={s.id}
              aria-label={s.shortName}
              className="rounded-[18px] border border-border bg-white p-4"
            >
              <p className="font-semibold">{s.shortName}</p>
              <p className="mb-3 text-12 text-muted">{details.join(', ')}</p>
              <ul className="flex flex-col gap-1.5">
                {main === 'reads' && (
                  <li className={cn(row, 'border-ink bg-white')}>
                    <StoryPicture
                      pictureKey={mainStory?.pictureKey ?? null}
                      pictureUrl={mainStory?.pictureUrl}
                      tint={mainStory?.pictureTint}
                      variant="glyph"
                      size={18}
                    />
                    <span className="flex-1">Main essay</span>
                    <span className="font-normal text-muted-strong">
                      {mainEssay?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT} words
                    </span>
                  </li>
                )}
                {main !== 'reads' && !dialogMode && (
                  <li>
                    <button
                      type="button"
                      onClick={() => setOwnFor({ id: s.id, shortName: s.shortName })}
                      className={cn(row, 'border-dashed border-edge text-teal hover:bg-paper')}
                    >
                      + Add {s.shortName}’s own essay
                    </button>
                  </li>
                )}
                {dialogMode && (needsPrompts || main !== 'reads') && (
                  <li>
                    <button
                      type="button"
                      onClick={() => setDialog(dialogMode)}
                      className={cn(row, 'border-dashed border-edge text-teal hover:bg-paper')}
                    >
                      + Add {s.shortName}’s own essay
                    </button>
                  </li>
                )}
                {schoolPrompts.map((p) => {
                  const pl = placementOf.get(p.id);
                  const g = pl?.groupId ? groupById.get(pl.groupId) : undefined;
                  const g2 = pl?.secondGroupId ? groupById.get(pl.secondGroupId) : undefined;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={(e) =>
                          setFull({ anchor: e.currentTarget, promptId: p.id, school: s.shortName })
                        }
                        title={p.text}
                        aria-haspopup="dialog"
                        aria-label={`${g ? g.name : 'Not grouped'}${g2 ? ` and ${g2.name}` : ''}, ${p.wordLimit} words: ${p.text}`}
                        className={cn(
                          row,
                          'hover:brightness-[0.97]',
                          g ? groupClasses[g.colorKey].box : 'border-border bg-subtle',
                          g2 && 'border-2 border-marigold',
                        )}
                      >
                        {g && <GroupDot colorKey={g.colorKey} />}
                        <span className="min-w-0 flex-1 truncate">
                          {g ? g.name : 'Not grouped'}
                          {g2 && ` + ${g2.name}`}
                        </span>
                        <span className="font-normal whitespace-nowrap text-muted-strong">
                          {p.wordLimit} words
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      {schools.length > SHOWN && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-3 min-h-9 text-13 font-semibold text-muted-strong hover:underline"
        >
          {showAll ? 'Show fewer schools' : `+ ${schools.length - SHOWN} more schools`}
        </button>
      )}
      <SchoolDialog mode={dialog} onClose={() => setDialog(null)} />
      {full && fullPrompt && (
        <PromptPopover
          anchor={full.anchor}
          prompt={fullPrompt}
          action={{ label: 'Show in By essay', onClick: () => onOpenPrompt(full.promptId) }}
          onClose={() => setFull(null)}
        />
      )}
      <OwnEssayPanel school={ownFor} onClose={() => setOwnFor(null)} />
    </>
  );
}
