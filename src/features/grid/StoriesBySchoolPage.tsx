// Written with Claude Code
// Stories by school: setup step 4, Edit setup, and the daily tab. School view
// is a mode of this page, ?view=<schoolId> (BUILD_GUIDE sections 12 and 14);
// the sidebar keeps "Stories by school" as the current step.
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BottomBar, Page, TextLink } from '@/components';
import { StepBar } from '@/app/StepBar';
import { useStudentData } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { defaultSchoolViewId, schoolById } from '@/lib/mock';
import { StoriesGrid } from './StoriesGrid';
import { StoriesList } from './StoriesList';
import { SchoolViewCard } from './SchoolViewCard';
import { gridPath, schoolViewHref, type GridMode } from './paths';
import { ViewAs } from './ViewAs';

export default function StoriesBySchoolPage({ mode }: { mode: GridMode }) {
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const finishSetup = useUserStore((s) => s.finishSetup);
  const [params] = useSearchParams();
  const viewId = params.get('view');
  const focus = viewId ? schoolById(viewId) : undefined;

  const status = 'No school hears a story twice';
  let bottomBar;
  if (mode === 'daily') {
    bottomBar = <BottomBar status={status} />;
  } else if (focus) {
    bottomBar = (
      <StepBar
        mode={mode}
        action={{
          label: 'Finish setup',
          onClick: () => {
            finishSetup();
            navigate('/home');
          },
        }}
      />
    );
  } else {
    bottomBar = (
      <StepBar
        mode={mode}
        status={status}
        action={{
          label: 'See it as a school',
          onClick: () => navigate(schoolViewHref(mode, defaultSchoolViewId())),
        }}
      />
    );
  }

  const base = focus ? `School view: ${focus.shortName}` : 'Stories by school';
  return (
    <Page
      title={mode === 'edit' ? `Edit setup: ${base}` : base}
      heading={focus ? `As ${focus.shortName} sees you` : 'Stories by school'}
      actions={<ViewAs mode={mode} current={focus?.id} />}
      bottomBar={bottomBar}
    >
      {viewId && !focus && (
        <p className="mb-4 text-muted">
          We couldn't find that school. <TextLink to={gridPath(mode)}>Show all schools</TextLink>
        </p>
      )}
      {!ready ? (
        <p role="status" className="text-14 text-muted">
          Loading your stories…
        </p>
      ) : (
        <div className="grid grid-cols-[240px_minmax(0,1fr)] gap-6">
          <StoriesList />
          <div className="flex flex-col gap-6">
            {focus && <SchoolViewCard school={focus} />}
            <StoriesGrid schoolHref={(id) => schoolViewHref(mode, id)} focusSchoolId={focus?.id} />
          </div>
        </div>
      )}
    </Page>
  );
}
