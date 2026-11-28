// Written with Claude Code
export type GridMode = 'setup' | 'edit' | 'daily';

/** The Stories by school page for each mode. */
export function gridPath(mode: GridMode) {
  if (mode === 'setup') return '/setup/stories-by-school';
  if (mode === 'edit') return '/settings/setup/stories-by-school';
  return '/stories-by-school';
}

/** School view is a mode of Stories by school: ?view=<schoolId> (BUILD_GUIDE section 14). */
export const schoolViewHref = (mode: GridMode, schoolId: string) =>
  `${gridPath(mode)}?view=${encodeURIComponent(schoolId)}`;
