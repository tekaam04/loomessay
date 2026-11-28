// Written with Claude Code
// Step 2: Main essay (BUILD_GUIDE section 10a; Figma "Main essay" and
// "Edit setup: Main essay"). No instruction text: title, chips, counts and
// states explain themselves. Mock only: changes live in page state until
// Supabase arrives (student_schools.in_main_essay, main_essay, stories).
import { useId, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, IconChevronDown, Page, TagToggle, toast } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import {
  COMMON_APP_CYCLE,
  MAIN_ESSAY_WORD_LIMIT,
  commonAppPrompts,
  promptOptionLabel,
} from '@/lib/commonApp';
import {
  commonAppSchools,
  demoMainEssay,
  demoStudentSchools,
  storyById,
  studentSchools,
} from '@/lib/mock';
import { StoryFields } from '@/features/stories/StoryFields';
import { canSaveStory, type StoryDraft } from '@/features/stories/storyDraft';

function CardHead({ label, right }: { label: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-12 font-semibold text-muted">{label}</p>
      {right && <p className="text-14 font-semibold text-teal-dark">{right}</p>}
    </div>
  );
}

const emptyStory: StoryDraft = {
  title: '',
  kind: 'essay',
  body: '',
  tags: [],
  pictureKey: 'radio',
};

export default function MainEssayPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const promptId = useId();

  const [inMain, setInMain] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(demoStudentSchools.map((s) => [s.schoolId, s.inMainEssay])),
  );
  const [prompt, setPrompt] = useState<number | null>(demoMainEssay.commonAppPrompt);
  const saved = storyById(demoMainEssay.storyId);
  const [story, setStory] = useState<StoryDraft>(
    saved
      ? {
          title: saved.title,
          kind: saved.kind,
          body: saved.body,
          tags: saved.tags,
          pictureKey: saved.pictureKey,
        }
      : emptyStory,
  );

  const commonApp = commonAppSchools();
  const ownApp = studentSchools().filter((s) => s.application === 'own');
  const reading = commonApp.filter((s) => inMain[s.id] ?? true).length;

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Main essay' : 'Main essay'}
      heading="Your main essay"
      bottomBar={
        <StepBar
          mode={mode}
          status={`Counts for ${reading} schools`}
          action={{ label: 'Find my prompts', onClick: () => navigate('/setup/schools/finding') }}
        />
      }
    >
      <div className="flex flex-col gap-6">
        <Card padded={false} className="flex flex-col gap-[18px] p-7">
          <CardHead
            label="SCHOOLS THAT READ IT"
            right={`${reading} of ${commonApp.length} schools`}
          />
          <div className="flex flex-wrap gap-2">
            {commonApp.map((s) => (
              <TagToggle
                key={s.id}
                pressed={inMain[s.id] ?? true}
                onToggle={(on) => setInMain({ ...inMain, [s.id]: on })}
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
        </Card>

        <Card padded={false} className="flex flex-col gap-[18px] p-7">
          <CardHead label="COMMON APP PROMPT" right={`${MAIN_ESSAY_WORD_LIMIT} words`} />
          <div className="relative">
            <label htmlFor={promptId} className="sr-only">
              Common App prompt ({COMMON_APP_CYCLE})
            </label>
            <select
              id={promptId}
              value={prompt ?? ''}
              onChange={(e) => setPrompt(e.target.value ? Number(e.target.value) : null)}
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
        </Card>

        <Card padded={false} className="flex flex-col gap-[18px] p-7">
          <CardHead label="YOUR STORY" />
          <StoryFields value={story} onChange={setStory} />
          <div className="flex justify-end">
            <Button
              variant="secondary"
              disabled={!canSaveStory(story)}
              onClick={() => toast(`${story.title} saved as your main essay story.`)}
            >
              Save story
            </Button>
          </div>
        </Card>
      </div>
    </Page>
  );
}
