// Written with Claude Code
// /settings/setup/:step opens the finished version of each setup step.
import { Navigate, useParams } from 'react-router-dom';
import AddSchoolsPage from '@/features/schools/AddSchoolsPage';
import PromptMapPage from '@/features/promptMap/PromptMapPage';
import StoriesBySchoolPage from '@/features/grid/StoriesBySchoolPage';
import SchoolViewPage from '@/features/grid/SchoolViewPage';

export default function EditSetupPage() {
  const { step } = useParams();
  switch (step) {
    case 'schools':
      return <AddSchoolsPage mode="edit" />;
    case 'prompt-map':
      return <PromptMapPage mode="edit" />;
    case 'stories-by-school':
      return <StoriesBySchoolPage mode="edit" />;
    case 'school-view':
      return <SchoolViewPage mode="edit" />;
    default:
      return <Navigate to="/settings/setup/schools" replace />;
  }
}
