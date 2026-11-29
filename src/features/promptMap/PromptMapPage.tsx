// Written with Claude Code
// Step 3: Prompt groups (BUILD_GUIDE section 11, route /setup/prompt-groups).
// Header with the live count pill and the By essay / By school toggle (the
// view lives in ?view=school, so switching never reloads). The bottom bar says
// how many prompts are not grouped or in 2 groups; "Continue to stories" turns
// on only when every prompt is in exactly one group. Every change saves to
// Supabase through the student store.
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Page, SegmentedToggle, StatusChip } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useStudentData, useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { statusText } from '@/lib/promptGroups';
import { ByEssayView } from './ByEssayView';
import { BySchoolView } from './BySchoolView';
import { usePromptGroups } from './usePromptGroups';

type View = 'essay' | 'school';
const TIP_KEY = 'prompt-groups-drag';
const HIGHLIGHT_MS = 3000;

function Tip() {
  const tips = useUserStore((s) => s.profile?.tipsDismissed);
  const dismissTip = useUserStore((s) => s.dismissTip);
  if (!tips || tips.includes(TIP_KEY)) return null;
  return (
    <div className="mb-4 flex justify-center">
      <p className="flex items-center gap-3 rounded-[10px] bg-teal-tint py-1 pr-1 pl-3.5 text-13 text-teal-dark">
        Drag prompts into a group, or let Loom pre-sort them
        <button
          type="button"
          onClick={() => dismissTip(TIP_KEY)}
          className="min-h-9 rounded-md px-2.5 font-semibold text-teal hover:underline"
        >
          Got it
        </button>
      </p>
    </div>
  );
}

export default function PromptMapPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const { ready } = useStudentData();
  const ensureGroups = useStudentStore((s) => s.ensureGroups);
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'school' ? 'school' : 'essay';
  const highlightId = params.get('highlight');
  const data = usePromptGroups();
  const { status, schools, placements } = data;

  useEffect(() => {
    if (ready) void ensureGroups();
  }, [ready, ensureGroups]);

  // The highlight from a By school chip fades after a few seconds.
  useEffect(() => {
    if (!highlightId) return;
    const t = window.setTimeout(() => {
      setParams(
        (p) => {
          p.delete('highlight');
          return p;
        },
        { replace: true },
      );
    }, HIGHLIGHT_MS);
    return () => window.clearTimeout(t);
  }, [highlightId, setParams]);

  const setView = (v: View) =>
    setParams(v === 'school' ? { view: 'school' } : {}, { replace: true });

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Prompt groups' : 'Prompt groups'}
      className="bg-dot-grid"
      heading={
        <span className="flex items-center gap-3">
          Prompt groups
          {ready && (
            <StatusChip className="border border-border bg-white">
              {placements.length} {placements.length === 1 ? 'prompt' : 'prompts'} from{' '}
              {schools.length} {schools.length === 1 ? 'school' : 'schools'}
            </StatusChip>
          )}
        </span>
      }
      actions={
        <SegmentedToggle<View>
          label="Show prompts"
          value={view}
          onChange={setView}
          options={[
            { value: 'essay', label: 'By essay' },
            { value: 'school', label: 'By school' },
          ]}
        />
      }
      bottomBar={
        <StepBar
          mode={mode}
          status={ready ? statusText(status) : undefined}
          action={{
            label: 'Continue to stories',
            disabled: !status.ready,
            onClick: () => {
              reachSetupStep(4);
              navigate('/setup/stories-by-school');
            },
          }}
        />
      }
    >
      {!ready ? (
        <p role="status" className="text-14 text-muted">
          Loading your prompts…
        </p>
      ) : view === 'essay' ? (
        <>
          <Tip />
          <ByEssayView mode={mode} data={data} highlightId={highlightId} />
        </>
      ) : (
        <BySchoolView
          data={data}
          onOpenPrompt={(promptId) => setParams({ highlight: promptId }, { replace: false })}
        />
      )}
    </Page>
  );
}
