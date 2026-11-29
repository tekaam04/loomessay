// Written with Claude Code
// Step 2: Main essay (BUILD_GUIDE section 10a; Figma "Main essay" and
// "Edit setup: Main essay"). No instruction text: the title, chips, counts and
// states explain themselves.
// - Schools that read it: a toggle chip per Common App school (writes
//   student_schools.in_main_essay at once), then each own-application school as
//   a last, dashed, non-clickable chip.
// - Common App prompt: the 7 prompts, saved to main_essay.common_app_prompt.
// - Your story: the shared StoryForm; Save writes a stories row and
//   main_essay.story_id. Save stays off until a tag is picked.
// - Find my prompts works with or without a story.
import { useId, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronDown, Page, TagToggle, toast } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { listSchools, useStudentData, useStudentStore } from '@/app/studentStore';
import {
  COMMON_APP_CYCLE,
  MAIN_ESSAY_WORD_LIMIT,
  commonAppPrompts,
  promptOptionLabel,
} from '@/lib/commonApp';
import { commonAppSchools, mainEssayCountLabel, mainEssaySchools } from '@/lib/mainEssay';
import { plural } from '@/lib/schoolSearch';
import { StoryForm } from '@/features/stories/StoryForm';
import { draftFromStory } from '@/features/stories/storyDraft';

/** A white card with the small caps label row (Figma "Head"). */
function Section({
  label,
  right,
  children,
}: {
  label: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-[18px] rounded-card border border-border bg-white p-7">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-12 font-semibold tracking-label text-muted">{label}</h2>
        {right && <p className="text-14 font-semibold text-teal-dark">{right}</p>}
      </div>
      {children}
    </section>
  );
}

export default function MainEssayPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const promptId = useId();
  const { ready } = useStudentData();
  const catalog = useStudentStore((s) => s.catalog);
  const list = useStudentStore((s) => s.list);
  const mainEssay = useStudentStore((s) => s.mainEssay);
  const stories = useStudentStore((s) => s.stories);
  const setInMainEssay = useStudentStore((s) => s.setInMainEssay);
  const setCommonAppPrompt = useStudentStore((s) => s.setCommonAppPrompt);
  const saveMainStory = useStudentStore((s) => s.saveMainStory);
  const uploadPicture = useStudentStore((s) => s.uploadPicture);

  const schools = listSchools({ catalog, list });
  const commonApp = commonAppSchools(schools);
  const ownApp = schools.filter((s) => s.application === 'own');
  const reading = mainEssaySchools(schools, list).length;
  const inMain = (id: string) => list.find((s) => s.schoolId === id)?.inMainEssay ?? true;
  const story = stories.find((s) => s.id === mainEssay?.storyId) ?? null;

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Main essay' : 'Main essay'}
      heading="Your main essay"
      bottomBar={
        <StepBar
          mode={mode}
          status={`Counts for ${plural(reading, 'school')}`}
          action={{
            label: 'Find my prompts',
            onClick: () => navigate('/setup/schools/finding'),
            disabled: schools.length === 0,
          }}
        />
      }
    >
      {!ready ? (
        <p role="status" className="text-14 text-muted">
          Loading your main essay…
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          <Section
            label="SCHOOLS THAT READ IT"
            right={mainEssayCountLabel(reading, commonApp.length)}
          >
            {schools.length === 0 ? (
              <p className="text-14 text-muted">Add your schools first.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {commonApp.map((s) => (
                  <TagToggle
                    key={s.id}
                    pressed={inMain(s.id)}
                    onToggle={(on) => setInMainEssay(s.id, on)}
                  >
                    {s.shortName}
                  </TagToggle>
                ))}
                {ownApp.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-dashed border-border bg-paper px-3 text-muted"
                  >
                    <span className="text-14">{s.shortName}</span>
                    <span className="text-12">own application</span>
                  </span>
                ))}
              </div>
            )}
          </Section>

          <Section label="COMMON APP PROMPT" right={`${MAIN_ESSAY_WORD_LIMIT} words`}>
            <div className="relative">
              <label htmlFor={promptId} className="sr-only">
                Common App prompt ({COMMON_APP_CYCLE})
              </label>
              <select
                id={promptId}
                value={mainEssay?.commonAppPrompt ?? ''}
                onChange={(e) => setCommonAppPrompt(e.target.value ? Number(e.target.value) : null)}
                className="h-11 w-full appearance-none rounded-lg border border-muted bg-white pr-10 pl-3.5 text-14 text-ink outline-none focus:border-2 focus:border-teal focus:pl-[13px]"
              >
                <option value="">Choose a prompt</option>
                {commonAppPrompts.map((p) => (
                  <option key={p.number} value={p.number}>
                    {promptOptionLabel(p)}
                  </option>
                ))}
              </select>
              <IconChevronDown
                size={20}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-strong"
              />
            </div>
          </Section>

          <Section label="YOUR STORY">
            <StoryForm
              // A new form when the saved story changes (e.g. loaded after a reload).
              key={story?.id ?? 'new'}
              initial={story ? draftFromStory(story) : null}
              onUpload={uploadPicture}
              onSave={async (draft) => {
                const ok = await saveMainStory(draft);
                if (ok) toast(`${draft.title.trim()} saved as your main essay story.`);
                return ok;
              }}
            />
          </Section>
        </div>
      )}
    </Page>
  );
}
