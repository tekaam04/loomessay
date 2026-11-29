// Written with Claude Code
// Main essay derived values (BUILD_GUIDE section 7): which of the student's
// schools read the Common App personal statement, and why the others don't.
// Never stored; computed from schools.application and student_schools.
import type { School, StudentSchool } from './types';

export type MainEssayStatus = 'reads' | 'own' | 'taken-out';
export type NotReadingReason = 'own application' | 'taken out';

type SchoolLike = Pick<School, 'id' | 'application'>;

/**
 * Whether a school reads the main essay. An own-application school never does,
 * whatever in_main_essay says; a Common App school does unless taken out.
 * A school missing from the list counts as in (the column default).
 */
export function mainEssayStatus(school: SchoolLike, list: StudentSchool[]): MainEssayStatus {
  if (school.application === 'own') return 'own';
  const row = list.find((s) => s.schoolId === school.id);
  return row?.inMainEssay === false ? 'taken-out' : 'reads';
}

/** Common App schools on the list: the "of N" in "16 of 17 schools". */
export const commonAppSchools = <T extends SchoolLike>(schools: T[]) =>
  schools.filter((s) => s.application === 'common_app');

/** Main essay schools: Common App schools still in the main essay. */
export const mainEssaySchools = <T extends SchoolLike>(schools: T[], list: StudentSchool[]) =>
  schools.filter((s) => mainEssayStatus(s, list) === 'reads');

/** Schools not reading the main essay, each with the reason the UI shows. */
export const notReadingMainEssay = <T extends SchoolLike>(schools: T[], list: StudentSchool[]) =>
  schools
    .map((school) => ({ school, status: mainEssayStatus(school, list) }))
    .filter((x) => x.status !== 'reads')
    .map(({ school, status }) => ({
      school,
      reason: (status === 'own' ? 'own application' : 'taken out') as NotReadingReason,
    }));

/** "16 of 17 schools" */
export const mainEssayCountLabel = (reading: number, of: number) =>
  `${reading} of ${of} ${of === 1 ? 'school' : 'schools'}`;
