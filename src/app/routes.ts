// Written with Claude Code
// Route paths and setup-step metadata shared by the router, guard and sidebar.
import type { SetupStepNumber } from '@/lib/types';

/** The four setup steps (BUILD_GUIDE section 9). School view is a mode of step 4. */
export const SETUP_STEPS: {
  step: SetupStepNumber;
  slug: 'schools' | 'main-essay' | 'prompt-groups' | 'stories-by-school';
  label: string;
  welcomeLabel: string;
  welcomeHint: string;
}[] = [
  {
    step: 1,
    slug: 'schools',
    label: 'Schools',
    welcomeLabel: 'Add your schools',
    welcomeHint: 'Loom pulls their prompts.',
  },
  {
    step: 2,
    slug: 'main-essay',
    label: 'Main essay',
    welcomeLabel: 'Set up your main essay',
    welcomeHint: 'Most of your schools read it.',
  },
  {
    step: 3,
    slug: 'prompt-groups',
    label: 'Prompt groups',
    welcomeLabel: 'Group your prompts',
    welcomeHint: 'Same question, one essay.',
  },
  {
    step: 4,
    slug: 'stories-by-school',
    label: 'Stories by school',
    welcomeLabel: 'Match stories to schools',
    welcomeHint: 'See what each school reads.',
  },
];

export type SetupSlug = (typeof SETUP_STEPS)[number]['slug'];

export const stepForSlug = (slug: string | undefined) => SETUP_STEPS.find((s) => s.slug === slug);

/** URL of a setup step during setup. */
export const setupPath = (step: SetupStepNumber): string =>
  `/setup/${SETUP_STEPS.find((s) => s.step === step)!.slug}`;

/** URL of the finished version of a step under Edit setup. */
export const editSetupPath = (slug: SetupSlug): string => `/settings/setup/${slug}`;

export const ABOUT_STEP_COUNT = 5;

export type SidebarMode = 'setup' | 'daily' | 'edit';

/** Edit setup pages use edit mode; otherwise setup until setup is done, then daily. */
export function sidebarModeFor(pathname: string, setupDone: boolean): SidebarMode {
  if (pathname.startsWith('/settings/setup')) return 'edit';
  return setupDone ? 'daily' : 'setup';
}
