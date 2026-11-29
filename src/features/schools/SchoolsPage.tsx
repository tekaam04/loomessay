// Written with Claude Code
// Schools (Figma "Schools"): the student's schools by deadline in the shared
// schools table; each row opens the school page. "+ Add a school" opens the
// finished Schools step under Edit setup.
import { useNavigate } from 'react-router-dom';
import { useStudentData } from '@/app/studentStore';
import { Button, Page } from '@/components';
import { SchoolTable } from '@/features/daily/SchoolTable';
import { useEssays } from '@/features/essays/useEssays';

export default function SchoolsPage() {
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const essays = useEssays();
  const n = essays.schools.length;
  return (
    <Page
      title="Schools"
      subtitle={ready ? `${n} ${n === 1 ? 'school' : 'schools'}, sorted by deadline` : undefined}
      actions={
        <Button variant="secondary" onClick={() => navigate('/settings/setup/schools')}>
          + Add a school
        </Button>
      }
    >
      {ready ? (
        <SchoolTable schools={essays.schoolSummaries} timeZone={essays.timeZone} />
      ) : (
        <p className="text-muted">Loading your schools…</p>
      )}
    </Page>
  );
}
