// Written with Claude Code
// Step 3: Prompt groups (BUILD_GUIDE section 11, route /setup/prompt-groups).
// Header with the live count pill and the By essay / By school toggle (the
// view lives in ?view=school, so switching never reloads). The bottom bar says
// "37 prompts → 6 essays" plus how many are not grouped or in 2 groups.
// "Pre-sort for me" sits next to the title: the main button while any prompt
// is not grouped, a quiet link once all are. After a pre-sort it becomes
// "Undo pre-sort" until the student moves a card themselves.
// "Continue to stories" turns on once one prompt is in a group; with prompts
// still open it asks first (section 11, "Leaving with prompts not grouped").
// Every change saves to Supabase through the student store.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Page, SegmentedToggle, StatusChip } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useStudentData, useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import {
  canContinueFromPromptGroups,
  hasOpenPrompts,
  openPromptLines,
  promptGroupsStatus,
} from '@/lib/openItems';
import { promptsFromSchoolsLabel } from '@/lib/promptCounts';
import { ContinueDialog } from './ContinueDialog';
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

const quietLink = 'min-h-9 text-13 font-semibold text-teal hover:underline';

function PresortControl({ notGrouped }: { notGrouped: number }) {
  const presortAll = useStudentStore((s) => s.presortAll);
  const undoPresort = useStudentStore((s) => s.undoPresort);
  const canUndo = useStudentStore((s) => !!s.presortBefore);
  if (canUndo)
    return (
      <button type="button" onClick={undoPresort} className={quietLink}>
        Undo pre-sort
      </button>
    );
  if (notGrouped > 0)
    return (
      <Button onClick={presortAll}>
        Pre-sort for me
      </Button>
    );
  return (
    <button type="button" onClick={presortAll} className={quietLink}>
      Pre-sort for me
    </button>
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
  const { open, schools, placements } = data;
  const [confirming, setConfirming] = useState(false);

  const goOn = () => {
    setConfirming(false);
    reachSetupStep(4);
    navigate('/setup/stories-by-school');
  };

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
              {promptsFromSchoolsLabel(placements.length, schools.length)}
            </StatusChip>
          )}
        </span>
      }
      titleActions={ready && <PresortControl notGrouped={open.notGrouped} />}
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
          status={ready ? promptGroupsStatus(open) : undefined}
          action={{
            label: 'Continue to stories',
            disabled: !ready || !canContinueFromPromptGroups(open),
            onClick: () => (hasOpenPrompts(open) ? setConfirming(true) : goOn()),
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
          {/* The first-use tip belongs to setup; Edit setup shows the finished step. */}
          {mode !== 'edit' && <Tip />}
          <ByEssayView mode={mode} data={data} highlightId={highlightId} />
        </>
      ) : (
        <BySchoolView
          data={data}
          onOpenPrompt={(promptId) => setParams({ highlight: promptId }, { replace: false })}
        />
      )}
      <ContinueDialog
        open={confirming}
        lines={openPromptLines(open)}
        onContinue={goOn}
        onClose={() => setConfirming(false)}
      />
    </Page>
  );
}
