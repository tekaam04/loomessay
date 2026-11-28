// Written with Claude Code
// Step 4: School view (BUILD_GUIDE section 14), during setup and under Edit setup.
import { useNavigate, useParams } from 'react-router-dom';
import { Page, TextLink } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useUserStore } from '@/app/userStore';
import { defaultSchoolViewId, schoolById } from '@/lib/mock';
import { StoriesGrid } from './StoriesGrid';
import { SchoolViewCard } from './SchoolViewCard';
import { schoolViewHref } from './paths';
import { ViewAs } from './ViewAs';

export default function SchoolViewPage({ mode }: { mode: StepMode }) {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const finishSetup = useUserStore((s) => s.finishSetup);
  const school = schoolById(schoolId ?? defaultSchoolViewId());

  const bar = (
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

  if (!school) {
    return (
      <Page title="School view" bottomBar={bar}>
        <p className="mb-4 text-muted">We couldn't find that school.</p>
        <TextLink to={schoolViewHref(mode, defaultSchoolViewId())}>Show the first school</TextLink>
      </Page>
    );
  }

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: School view' : `${school.shortName} · School view`}
      heading={`As ${school.shortName} sees you`}
      actions={<ViewAs mode={mode} current={school.id} />}
      bottomBar={bar}
    >
      <div className="flex flex-col gap-6">
        <SchoolViewCard school={school} />
        <StoriesGrid schoolHref={(id) => schoolViewHref(mode, id)} focusSchoolId={school.id} />
      </div>
    </Page>
  );
}
