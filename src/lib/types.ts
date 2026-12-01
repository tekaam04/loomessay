// Written with Claude Code
// App-side shapes of the Supabase tables in BUILD_GUIDE section 7.
// Field names are camelCase here; the SQL uses snake_case.
import type { GroupColorKey, PictureKey } from '@/styles/tokens';
import type { Round, RoundDeadlines } from './rounds';

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  city: string | null;
  country: string | null;
  timeZone: string;
  remindDaysBefore: number;
  emailReminders: boolean;
  warnOnRepeat: boolean;
  onboardingDone: boolean;
  tipsDismissed: string[];
}

export type SetupStepNumber = 1 | 2 | 3 | 4;

export interface School {
  id: string;
  name: string;
  shortName: string;
  aliases: string[];
  city: string;
  state: string;
  /** 'common_app' schools read the main essay; 'own' = the school's own application (MIT). */
  application: 'common_app' | 'own';
  /**
   * ISO timestamp in UTC. 11:59 pm Eastern is stored as 04:59 UTC the next day.
   * In the catalog: the Regular Decision date (null = rolling or unknown). For a
   * school on the student's list (listSchools): the chosen round's date, or
   * null when the student hasn't typed one for a round with no date.
   */
  deadlineAt: string | null;
  /** Dates of the rounds the school offers (school_deadlines). */
  deadlines?: RoundDeadlines;
  /** null = seed school; a user id = a student added it ("Can't find your school?"). */
  addedBy?: string | null;
  /** Loom couldn't verify this school's prompts: none are seeded, each student adds their own. */
  needsStudentPrompts?: boolean;
}

export interface SchoolPrompt {
  id: string;
  schoolId: string;
  text: string;
  wordLimit: number;
  /** null = seed prompt; a user id = a student added it ("+ Add essay"). */
  addedBy: string | null;
  /** The official page the seed prompt was checked against; null for student-added prompts. */
  sourceUrl: string | null;
  /** Date (YYYY-MM-DD) the text and word limit were confirmed on sourceUrl; null = couldn't verify. */
  verifiedOn: string | null;
  /** Hand label for testing the pre-sort rule. Not part of the database. */
  expectedGroup: GroupColorKey;
}

/** student_schools: the student's list. */
export interface StudentSchool {
  schoolId: string;
  /** false = the student took this school out of the main essay. */
  inMainEssay: boolean;
  /** The student said this school has no supplement (it stops asking for prompts). */
  noSupplement?: boolean;
  /** The round the student applies in (default Regular). */
  round?: Round;
  /** The date the student typed when their round has none (ISO, UTC). */
  customDeadlineAt?: string | null;
}

/** main_essay: the Common App personal statement, one per student. */
export interface MainEssay {
  /** 1–7, or null if not chosen yet. */
  commonAppPrompt: number | null;
  wordLimit: number;
  storyId: string | null;
}

export interface EssayGroup {
  id: string;
  name: string;
  colorKey: GroupColorKey;
  needsStory: boolean;
  position: number;
}

export interface PromptPlacement {
  promptId: string;
  groupId: string | null;
  secondGroupId: string | null;
}

export interface Story {
  id: string;
  title: string;
  /** The side showing when it was saved. */
  kind: 'essay' | 'idea';
  /** The full essay text ("Paste a full essay"). */
  body: string;
  /** The idea text ("Just an idea"). Both are kept so switching never loses work. */
  idea: string;
  tags: string[];
  pictureKey: PictureKey | null;
  pictureUrl: string | null;
  /**
   * The colors of another picture, once every picture is used, so no two
   * stories look the same. null = the picture's own colors.
   */
  pictureTint?: PictureKey | null;
}

export interface SchoolStoryOverride {
  groupId: string;
  schoolId: string;
  /** null = "No story" for this school. */
  storyId: string | null;
}

export interface EssayDraft {
  id: string;
  /** null = the main essay */
  groupId: string | null;
  /** 'base', 'limit:150', 'school:<schoolId>', or 'main' */
  versionKey: string;
  body: string;
  googleDocUrl: string | null;
  complete: boolean;
}
