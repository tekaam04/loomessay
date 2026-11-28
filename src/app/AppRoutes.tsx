// Written with Claude Code
// Every route from BUILD_GUIDE section 6, behind one guard.
import { Route, Routes } from 'react-router-dom';
import { AppLayout, BareLayout } from './layouts';
import { RouteGuard } from './RouteGuard';
import EditSetupPage from './pages/EditSetupPage';
import HelloPage from './pages/HelloPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import StylesPage from './pages/StylesPage';
import AboutStepPage from '@/features/onboarding/AboutStepPage';
import SignInPage from '@/features/onboarding/SignInPage';
import WelcomePage from '@/features/onboarding/WelcomePage';
import AddSchoolsPage from '@/features/schools/AddSchoolsPage';
import FindingPromptsPage from '@/features/schools/FindingPromptsPage';
import SchoolPage from '@/features/schools/SchoolPage';
import SchoolsPage from '@/features/schools/SchoolsPage';
import PromptMapPage from '@/features/promptMap/PromptMapPage';
import SchoolViewPage from '@/features/grid/SchoolViewPage';
import StoriesBySchoolPage from '@/features/grid/StoriesBySchoolPage';
import EssayEditorPage from '@/features/essays/EssayEditorPage';
import EssaysPage from '@/features/essays/EssaysPage';
import ProfilePage from '@/features/profile/ProfilePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RouteGuard />}>
        <Route element={<BareLayout />}>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/welcome/about/:step" element={<AboutStepPage />} />
        </Route>
        <Route element={<AppLayout />}>
          {/* "/" always redirects in the guard; this only renders if it can't. */}
          <Route path="/" element={<NotFoundPage />} />
          <Route path="/welcome" element={<WelcomePage />} />

          <Route path="/setup/schools" element={<AddSchoolsPage mode="setup" />} />
          <Route path="/setup/schools/finding" element={<FindingPromptsPage />} />
          <Route path="/setup/prompt-map" element={<PromptMapPage mode="setup" />} />
          <Route path="/setup/stories-by-school" element={<StoriesBySchoolPage mode="setup" />} />
          <Route path="/setup/school-view" element={<SchoolViewPage mode="setup" />} />
          <Route path="/setup/school-view/:schoolId" element={<SchoolViewPage mode="setup" />} />

          <Route path="/home" element={<HomePage />} />
          <Route path="/essays" element={<EssaysPage />} />
          <Route path="/essays/:groupId" element={<EssayEditorPage />} />
          <Route path="/essays/:groupId/:versionKey" element={<EssayEditorPage />} />
          <Route path="/schools" element={<SchoolsPage />} />
          <Route path="/schools/:schoolId" element={<SchoolPage />} />
          <Route path="/stories-by-school" element={<StoriesBySchoolPage mode="daily" />} />
          <Route path="/settings/setup/:step" element={<EditSetupPage />} />
          <Route
            path="/settings/setup/school-view/:schoolId"
            element={<SchoolViewPage mode="edit" />}
          />

          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/styles" element={<StylesPage />} />
          <Route path="/hello" element={<HelloPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
