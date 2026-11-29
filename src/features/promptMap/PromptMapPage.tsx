// Written with Claude Code
// Step 3: Prompt groups (BUILD_GUIDE section 11, was "Prompt map"). Shows the Not grouped tray, the
// fixed Main essay box under it, the six group boxes and the By essay / By
// school toggle. By essay still shows mock data; By school and the count read the
// student's Supabase rows (their own added schools and prompts included).
// Dragging and the "+ Add essay" panel come in Step 4.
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
import { listSchools, useStudentStore } from '@/app/studentStore';
import { BySchoolView } from './BySchoolView';
import { useUserStore } from '@/app/userStore';
import { cn } from '@/lib/cn';
import {
  demoGroups,
  demoMainEssay,
  mainEssaySchools,
  notReadingMainEssay,
  promptsInGroup,
  schoolById,
  storyById,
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
  const catalog = useStudentStore((s) => s.catalog);
  const list = useStudentStore((s) => s.list);
  const allPrompts = useStudentStore((s) => s.prompts);
  const schools = listSchools({ catalog, list });
  const onList = new Set(schools.map((s) => s.id));
  const prompts = allPrompts.filter((p) => onList.has(p.schoolId));
  const essays = demoGroups.filter((g) => promptsInGroup(g.id).length > 0).length;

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
        <BySchoolView />
      )}
    </Page>
  );
}
