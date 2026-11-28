// Written with Claude Code
// Stories by school: setup step 3, Edit setup, and the daily tab.
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BottomBar, Page } from '@/components';
import { StepBar } from '@/app/StepBar';
import { useUserStore } from '@/app/userStore';
import { defaultSchoolViewId, schoolById } from '@/lib/mock';
import { StoriesGrid } from './StoriesGrid';
import { StoriesList } from './StoriesList';
import { SchoolViewCard } from './SchoolViewCard';

import { schoolViewHref, type GridMode } from './paths';
import { ViewAs } from './ViewAs';

export default function StoriesBySchoolPage({ mode }: { mode: GridMode }) {
  const navigate = useNavigate();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const [params] = useSearchParams();
  const focus = mode === 'daily' ? schoolById(params.get('school') ?? undefined) : undefined;

  const bottomBar =
    mode === 'daily' ? (
      <BottomBar status="No school hears a story twice" />
    ) : (
      <StepBar
        mode={mode}
        status="No school hears a story twice"
        action={{
          label: 'See it as a school',
          onClick: () => {
            reachSetupStep(4);
            navigate(`/setup/school-view/${defaultSchoolViewId()}`);
          },
        }}
      />
    );

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Stories by school' : 'Stories by school'}
      heading="Stories by school"
      actions={<ViewAs mode={mode} current={focus?.id} />}
      bottomBar={bottomBar}
    >
      <div className="grid grid-cols-[240px_minmax(0,1fr)] gap-6">
        <StoriesList />
        <div className="flex flex-col gap-6">
          <StoriesGrid schoolHref={(id) => schoolViewHref(mode, id)} focusSchoolId={focus?.id} />
          {focus && <SchoolViewCard school={focus} />}
        </div>
      </div>
    </Page>
  );
}
