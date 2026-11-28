// Written with Claude Code
// Step 2: Prompt map (BUILD_GUIDE section 11). Shows the six group boxes and the
// By essay / By school toggle with mock data. Dragging comes in Step 4.
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, GroupDot, Page, SegmentedToggle, StatusChip, groupClasses } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useUserStore } from '@/app/userStore';
import { cn } from '@/lib/cn';
import {
  demoGroups,
  promptsForSchool,
  promptsInGroup,
  schoolById,
  studentPrompts,
  studentSchools,
} from '@/lib/mock';

type View = 'essay' | 'school';

export default function PromptMapPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'school' ? 'school' : 'essay';
  const prompts = studentPrompts();
  const schools = studentSchools();
  const essays = demoGroups.filter((g) => promptsInGroup(g.id).length > 0).length;

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Prompt map' : 'Prompt map'}
      heading={
        <span className="flex items-center gap-3">
          Prompt map
          <StatusChip>
            {prompts.length} prompts · {schools.length} schools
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
              reachSetupStep(3);
              navigate('/setup/stories-by-school');
            },
          }}
        />
      }
    >
      {view === 'essay' ? (
        <div className="grid grid-cols-[240px_1fr] gap-6">
          <Card>
            <p className="mb-1 font-semibold">Not grouped</p>
            <p className="text-13 text-muted">Every prompt has a group.</p>
          </Card>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {demoGroups.map((g) => {
              const items = promptsInGroup(g.id);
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
                  {items.length === 0 ? (
                    <p className="text-13 text-muted-strong">Drop prompts here</p>
                  ) : (
                    <p className="line-clamp-2 text-13 text-muted-strong">
                      {schoolById(items[0]!.schoolId)?.shortName} · {items[0]!.wordLimit}:{' '}
                      {items[0]!.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
          {schools.map((s) => (
            <Card key={s.id}>
              <p className="mb-2 font-semibold">{s.shortName}</p>
              <p className="text-13 text-muted">
                {promptsForSchool(s.id)
                  .map((p) => p.wordLimit)
                  .join(' · ')}{' '}
                words
              </p>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
}
