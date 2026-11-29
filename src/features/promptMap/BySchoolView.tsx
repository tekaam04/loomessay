// Written with Claude Code
// Prompt groups, By school view (BUILD_GUIDE section 11), from the student's
// Supabase rows: one box per school on their list (deadline order), including
// schools they added. The first chip is "Main essay, 650 words" for main essay
// schools; then each prompt they can see, in its group's color. A school that
// doesn't read the main essay, or has no prompts yet, shows the dashed
// "+ Add {School}'s own essay" row. For a school Loom has no prompts for (or one
// the student added) that row opens the school's prompts dialog.
import { useState } from 'react';
import { GroupDot, StoryPicture, groupClasses } from '@/components';
import { listSchools, promptsOf, useStudentData, useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { cn } from '@/lib/cn';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import { mainEssayStatus } from '@/lib/mainEssay';
import { SchoolDialog, type SchoolDialogMode } from '@/features/schools/SchoolDialog';

export function BySchoolView() {
  const { ready } = useStudentData();
  const userId = useUserStore((s) => s.userId);
  const catalog = useStudentStore((s) => s.catalog);
  const list = useStudentStore((s) => s.list);
  const prompts = useStudentStore((s) => s.prompts);
  const placements = useStudentStore((s) => s.placements);
  const groups = useStudentStore((s) => s.groups);
  const mainEssay = useStudentStore((s) => s.mainEssay);
  const stories = useStudentStore((s) => s.stories);
  const [dialog, setDialog] = useState<SchoolDialogMode | null>(null);

  if (!ready) {
    return (
      <p role="status" className="text-14 text-muted">
        Loading your schools…
      </p>
    );
  }

  const schools = listSchools({ catalog, list });
  const mainStory = stories.find((s) => s.id === mainEssay?.storyId);
  const groupOf = (promptId: string) => {
    const pl = placements.find((p) => p.promptId === promptId);
    return groups.find((g) => g.id === pl?.groupId);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
        {schools.map((s) => {
          const main = mainEssayStatus(s, list);
          const own = !!userId && s.addedBy === userId;
          const schoolPrompts = promptsOf(prompts, s.id);
          const noSupplement = list.find((x) => x.schoolId === s.id)?.noSupplement ?? false;
          const showAddRow = main !== 'reads' || (schoolPrompts.length === 0 && !noSupplement);
          const opens: SchoolDialogMode | null = own
            ? { kind: 'edit', schoolId: s.id }
            : s.needsStudentPrompts
              ? { kind: 'prompts', schoolId: s.id }
              : null;
          return (
            <section
              key={s.id}
              aria-label={s.shortName}
              className="rounded-card border border-border bg-white p-4"
            >
              <p className="font-semibold">{s.shortName}</p>
              {main !== 'reads' && (
                <p className="text-12 text-muted">
                  {main === 'own' ? 'own application' : 'taken out of the main essay'}
                </p>
              )}
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {main === 'reads' && (
                  <li className="inline-flex items-center gap-1.5 rounded-xl border border-ink bg-white px-2 py-1 text-12 font-semibold">
                    <StoryPicture
                      pictureKey={mainStory?.pictureKey ?? null}
                      variant="glyph"
                      size={14}
                    />
                    Main essay, {mainEssay?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT} words
                  </li>
                )}
                {showAddRow && (
                  <li className="w-full">
                    <button
                      type="button"
                      onClick={() => opens && setDialog(opens)}
                      className="min-h-9 w-full rounded-xl border border-dashed border-edge px-3 text-left text-12 font-semibold text-teal hover:bg-paper"
                    >
                      + Add {s.shortName}&apos;s own essay
                    </button>
                  </li>
                )}
                {schoolPrompts.map((p) => {
                  const g = groupOf(p.id);
                  return (
                    <li
                      key={p.id}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-xl px-2 py-1 text-12 font-semibold text-ink',
                        g ? groupClasses[g.colorKey].chip : 'bg-subtle',
                      )}
                    >
                      {g && <GroupDot colorKey={g.colorKey} />}
                      {g ? g.name : 'Not grouped'}, {p.wordLimit}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <SchoolDialog mode={dialog} onClose={() => setDialog(null)} />
    </>
  );
}
