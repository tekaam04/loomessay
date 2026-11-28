// Written with Claude Code
export type GridMode = 'setup' | 'edit' | 'daily';

/** Where clicking a school (or its View as chip) goes in each mode. */
export function schoolViewHref(mode: GridMode, schoolId: string) {
  if (mode === 'setup') return `/setup/school-view/${schoolId}`;
  if (mode === 'edit') return `/settings/setup/school-view/${schoolId}`;
  return `/stories-by-school?school=${schoolId}`;
}
