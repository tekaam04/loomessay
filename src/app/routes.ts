// Written with Claude Code
// Route paths and setup-step metadata shared by the router, guard and sidebar.
import type { SetupStepNumber } from '@/lib/types';

export const SETUP_STEPS: {
  step: SetupStepNumber;
  slug: 'schools' | 'prompt-map' | 'stories-by-school' | 'school-view';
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
    slug: 'prompt-map',
    label: 'Prompt map',
    welcomeLabel: 'Map your prompts',
    welcomeHint: 'Same question, one essay.',
  },
  {
    step: 3,
    slug: 'stories-by-school',
    label: 'Stories by school',
    welcomeLabel: 'Add your stories',
    welcomeHint: 'Match stories to essays.',
  },
  {
    step: 4,
    slug: 'school-view',
    label: 'School view',
    welcomeLabel: 'See it as each school',
    welcomeHint: 'Who hears what.',
  },
];

export type SetupSlug = (typeof SETUP_STEPS)[number]['slug'];

export const stepForSlug = (slug: string | undefined) => SETUP_STEPS.find((s) => s.slug === slug);

/** URL of a setup step during setup. Step 4 needs a school id. */
export function setupPath(step: SetupStepNumber, schoolId: string): string {
  switch (step) {
    case 1:
      return '/setup/schools';
    case 2:
      return '/setup/prompt-map';
    case 3:
      return '/setup/stories-by-school';
    case 4:
      return `/setup/school-view/${schoolId}`;
  }
}

/** URL of the finished version of a step under Edit setup. */
export function editSetupPath(slug: SetupSlug, schoolId?: string): string {
  return slug === 'school-view' && schoolId
    ? `/settings/setup/school-view/${schoolId}`
    : `/settings/setup/${slug}`;
}

export const ABOUT_STEP_COUNT = 5;

export type SidebarMode = 'setup' | 'daily' | 'edit';

/** Edit setup pages use edit mode; otherwise setup until setup is done, then daily. */
export function sidebarModeFor(pathname: string, setupDone: boolean): SidebarMode {
  if (pathname.startsWith('/settings/setup')) return 'edit';
  return setupDone ? 'daily' : 'setup';
}
