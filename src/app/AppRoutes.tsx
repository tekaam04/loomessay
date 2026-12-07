// Written with Claude Code
// Every route from BUILD_GUIDE section 6, behind one guard.
import { Route, Routes } from 'react-router-dom';
import { RenameRedirect } from './RenameRedirect';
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
import LandingPage from '@/features/landing/LandingPage';
import PrivacyPage from '@/features/legal/PrivacyPage';
import TermsPage from '@/features/legal/TermsPage';
import AddSchoolsPage from '@/features/schools/AddSchoolsPage';
import MainEssayPage from '@/features/mainEssay/MainEssayPage';
import FindingPromptsPage from '@/features/schools/FindingPromptsPage';
import SchoolPage from '@/features/schools/SchoolPage';
import SchoolsPage from '@/features/schools/SchoolsPage';
import PromptMapPage from '@/features/promptMap/PromptMapPage';
import StoriesBySchoolPage from '@/features/grid/StoriesBySchoolPage';
import EssayEditorPage from '@/features/essays/EssayEditorPage';
import EssaysPage from '@/features/essays/EssaysPage';
import ProfilePage from '@/features/profile/ProfilePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RouteGuard />}>
        <Route element={<BareLayout wide />}>
          {/* Signed out only: the guard sends signed-in users to their start page. */}
          <Route path="/" element={<LandingPage />} />
          {/* Public for everyone (Google's OAuth consent screen links to them). */}
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
        </Route>
        <Route element={<BareLayout />}>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/welcome/about/:step" element={<AboutStepPage />} />
        </Route>
        <Route element={<AppLayout />}>
          <Route path="/welcome" element={<WelcomePage />} />

          <Route path="/setup/schools" element={<AddSchoolsPage mode="setup" />} />
          <Route path="/setup/main-essay" element={<MainEssayPage mode="setup" />} />
          <Route path="/setup/schools/finding" element={<FindingPromptsPage />} />
          <Route path="/setup/prompt-groups" element={<PromptMapPage mode="setup" />} />
          {/* "Prompt map" was renamed "Prompt groups"; old links still land on the right page. */}
          <Route path="/setup/prompt-map" element={<RenameRedirect to="/setup/prompt-groups" />} />
          <Route
            path="/settings/setup/prompt-map"
            element={<RenameRedirect to="/settings/setup/prompt-groups" />}
          />
          {/* School view is ?view=<schoolId> on this page (BUILD_GUIDE section 14). */}
          <Route path="/setup/stories-by-school" element={<StoriesBySchoolPage mode="setup" />} />

          <Route path="/home" element={<HomePage />} />
          <Route path="/essays" element={<EssaysPage />} />
          <Route path="/essays/:groupId" element={<EssayEditorPage />} />
          <Route path="/essays/:groupId/:versionKey" element={<EssayEditorPage />} />
          <Route path="/schools" element={<SchoolsPage />} />
          <Route path="/schools/:schoolId" element={<SchoolPage />} />
          <Route path="/stories-by-school" element={<StoriesBySchoolPage mode="daily" />} />
          {/* :step is schools, main-essay, prompt-groups or stories-by-school. */}
          <Route path="/settings/setup/:step" element={<EditSetupPage />} />

          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/styles" element={<StylesPage />} />
          <Route path="/hello" element={<HelloPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
