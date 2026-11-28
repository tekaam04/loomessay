// Written with Claude Code
// Step 1: Add schools (BUILD_GUIDE section 10, Figma "Add schools (18 added)").
// Search and paste-a-list come in Step 3.
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button, Card, IconCheck, Page, StatusChip } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useUserStore } from '@/app/userStore';
import { demoProfile, promptsForSchool, studentPrompts, studentSchools } from '@/lib/mock';
import { formatDeadlineDate } from '@/lib/timezone';

export default function AddSchoolsPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const list = studentSchools();
  const promptCount = studentPrompts().length;
  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Schools' : 'Add schools'}
      heading="Which schools are you applying to?"
      bottomBar={
        <StepBar
          mode={mode}
          status={`${list.length} schools, ${promptCount} prompts`}
          action={{
            label: 'Continue to main essay',
            onClick: () => {
              reachSetupStep(2);
              navigate('/setup/main-essay');
            },
            disabled: list.length === 0,
          }}
        />
      }
    >
      <div className="mb-6 flex items-center gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Search schools</span>
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            placeholder="Type a school name, like Penn or Rice"
            className="h-11 w-full rounded-lg border border-muted-strong bg-white pr-4 pl-11 text-14 placeholder:text-muted"
          />
        </label>
        <Button variant="secondary">Paste a list instead</Button>
      </div>
      <Card padded={false}>
        <p className="border-b border-border px-5 py-3 text-13 font-semibold text-muted-strong">
          {list.length} schools, {promptCount} prompts found, sorted by deadline
        </p>
        <ul className="divide-y divide-border">
          {list.map((s) => (
            <li key={s.id} className="flex items-center gap-6 px-5 py-3 hover:bg-paper">
              <span className="min-w-0 flex-1">
                <span className="block text-14 font-semibold text-ink">{s.shortName}</span>
                <span className="block text-13 text-muted">{s.name}</span>
              </span>
              <span className="w-24 text-14 text-muted-strong">
                Due {formatDeadlineDate(s.deadlineAt, demoProfile.timeZone)}
              </span>
              <StatusChip tone="green" icon={IconCheck}>
                {promptsForSchool(s.id).length} prompts
              </StatusChip>
              <button
                type="button"
                className="h-hit rounded-md px-1 text-14 text-muted-strong hover:text-terracotta hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  );
}
