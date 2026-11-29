// Written with Claude Code
// Step 3: Prompt groups (BUILD_GUIDE section 11, was "Prompt map"). Shows the Not grouped tray, the
// fixed Main essay box under it, the six group boxes and the By essay / By
// school toggle with mock data. Dragging and "+ Add essay" come in Step 4.
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  GroupDot,
  Page,
  SegmentedToggle,
  StatusChip,
  StoryPicture,
  groupClasses,
} from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useUserStore } from '@/app/userStore';
import { cn } from '@/lib/cn';
import {
  demoGroups,
  demoMainEssay,
  demoPlacements,
  groupById,
  mainEssaySchools,
  mainEssayStatus,
  notReadingMainEssay,
  promptsForSchool,
  promptsInGroup,
  schoolById,
  storyById,
  studentPrompts,
  studentSchools,
} from '@/lib/mock';

type View = 'essay' | 'school';

/** The fixed Main essay box: not draggable, nothing can be dropped on it. */
function MainEssayBox({ mode }: { mode: StepMode }) {
  const story = storyById(demoMainEssay.storyId);
  const notReading = notReadingMainEssay();
  const to = mode === 'edit' ? '/settings/setup/main-essay' : '/setup/main-essay';
  return (
    <section aria-label="Main essay" className="rounded-card border-2 border-ink bg-white p-4">
      <p className="mb-3 flex items-center gap-2 text-14 font-semibold">
        Main essay
        <span className="rounded-full border border-ink px-1.5 text-12">Fixed</span>
      </p>
      <Link
        to={to}
        className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-paper"
      >
        <StoryPicture pictureKey={story?.pictureKey ?? null} />
        <span className="min-w-0 text-13">
          <span className="block font-semibold text-ink">
            {demoMainEssay.commonAppPrompt
              ? `Common App prompt ${demoMainEssay.commonAppPrompt}`
              : 'Common App prompt'}
          </span>
          <span className="block text-muted">
            {demoMainEssay.wordLimit} words, {mainEssaySchools().length} schools
          </span>
        </span>
      </Link>
      {notReading.length > 0 && (
        <>
          <p className="mt-4 mb-1 text-12 font-semibold text-muted">Not reading it</p>
          <ul className="text-13 text-muted-strong">
            {notReading.map(({ school, reason }) => (
              <li key={school.id}>
                {school.shortName} ({reason})
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function PromptMapPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'school' ? 'school' : 'essay';
  const prompts = studentPrompts();
  const schools = studentSchools();
  const essays = demoGroups.filter((g) => promptsInGroup(g.id).length > 0).length;
  const mainStory = storyById(demoMainEssay.storyId);

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Prompt groups' : 'Prompt groups'}
      heading={
        <span className="flex items-center gap-3">
          Prompt groups
          <StatusChip className="border border-border bg-white">
            {prompts.length} prompts from {schools.length} schools
          </StatusChip>
        </span>
      }
      actions={
        <SegmentedToggle<View>
          label="Show prompts"
          value={view}
          onChange={(v) => setParams(v === 'school' ? { view: 'school' } : {}, { replace: true })}
          options={[
            { value: 'essay', label: 'By essay' },
            { value: 'school', label: 'By school' },
          ]}
        />
      }
      bottomBar={
        <StepBar
          mode={mode}
          status={`${prompts.length} prompts → ${essays} essays`}
          action={{
            label: 'Continue to stories',
            onClick: () => {
              reachSetupStep(4);
              navigate('/setup/stories-by-school');
            },
          }}
        />
      }
    >
      {view === 'essay' ? (
        <div className="grid grid-cols-[240px_1fr] gap-6">
          <div className="flex flex-col gap-4">
            <Card padded={false} className="p-4">
              <p className="mb-1 flex items-center gap-2 font-semibold">
                Not grouped <StatusChip>0</StatusChip>
              </p>
              <p className="text-13 text-muted">Every prompt has a group.</p>
            </Card>
            <MainEssayBox mode={mode} />
          </div>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {demoGroups.map((g) => {
              const items = promptsInGroup(g.id);
              const top = items[0];
              return (
                <div
                  key={g.id}
                  className={cn('min-h-36 rounded-xl border-2 p-4', groupClasses[g.colorKey].box)}
                >
                  <p className="mb-2 flex items-center gap-2 font-semibold">
                    <GroupDot colorKey={g.colorKey} />
                    {g.name}
                    <span className="ml-auto text-13 font-normal text-muted-strong">
                      {items.length}
                    </span>
                  </p>
                  {top ? (
                    <p className="line-clamp-2 text-13 text-muted-strong">
                      {schoolById(top.schoolId)?.shortName}, {top.wordLimit} words: {top.text}
                    </p>
                  ) : (
                    <p className="text-13 text-muted-strong">Drop prompts here</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
          {schools.map((s) => {
            const main = mainEssayStatus(s.id);
            return (
              <Card key={s.id} padded={false} className="p-4">
                <p className="font-semibold">{s.shortName}</p>
                {main !== 'reads' && (
                  <p className="text-12 text-muted">
                    {main === 'own' ? 'own application' : 'taken out of the main essay'}
                  </p>
                )}
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {main === 'reads' ? (
                    <li className="inline-flex items-center gap-1.5 rounded-xl border border-ink bg-white px-2 py-1 text-12 font-semibold">
                      <StoryPicture
                        pictureKey={mainStory?.pictureKey ?? null}
                        variant="glyph"
                        size={14}
                      />
                      Main essay, {demoMainEssay.wordLimit} words
                    </li>
                  ) : (
                    <li className="w-full">
                      <button
                        type="button"
                        className="min-h-9 w-full rounded-xl border border-dashed border-edge px-3 text-left text-12 font-semibold text-teal hover:bg-paper"
                      >
                        + Add {s.shortName}&apos;s own essay
                      </button>
                    </li>
                  )}
                  {promptsForSchool(s.id).map((p) => {
                    const g = groupById(
                      demoPlacements.find((pl) => pl.promptId === p.id)?.groupId ?? undefined,
                    );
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
              </Card>
            );
          })}
        </div>
      )}
    </Page>
  );
}
