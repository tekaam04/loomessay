// Written with Claude Code
// /settings/setup/:step opens the finished version of each setup step.
import { Navigate, useParams } from 'react-router-dom';
import AddSchoolsPage from '@/features/schools/AddSchoolsPage';
import PromptMapPage from '@/features/promptMap/PromptMapPage';
import StoriesBySchoolPage from '@/features/grid/StoriesBySchoolPage';
import MainEssayPage from '@/features/mainEssay/MainEssayPage';

export default function EditSetupPage() {
  const { step } = useParams();
  switch (step) {
    case 'schools':
      return <AddSchoolsPage mode="edit" />;
    case 'main-essay':
      return <MainEssayPage mode="edit" />;
    case 'prompt-groups':
      return <PromptMapPage mode="edit" />;
    case 'stories-by-school':
      return <StoriesBySchoolPage mode="edit" />;
    default:
      return <Navigate to="/settings/setup/schools" replace />;
  }
}
