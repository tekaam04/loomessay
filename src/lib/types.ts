// Written with Claude Code
// App-side shapes of the Supabase tables in BUILD_GUIDE section 7.
// Field names are camelCase here; the SQL uses snake_case.
import type { GroupColorKey, PictureKey } from '@/styles/tokens';

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  city: string | null;
  country: string | null;
  timeZone: string;
  gradYear: number | null;
  startTerm: string | null;
  isInternational: boolean | null;
  isFirstGen: boolean | null;
  needsAid: boolean | null;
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
  /** ISO timestamp in UTC. 11:59 pm Eastern is stored as 04:59 UTC the next day. */
  deadlineAt: string;
}

export interface SchoolPrompt {
  id: string;
  schoolId: string;
  text: string;
  wordLimit: number;
  /** Hand label for testing the pre-sort rule. Not part of the database. */
  expectedGroup: GroupColorKey;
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
  kind: 'essay' | 'idea';
  body: string;
  tags: string[];
  pictureKey: PictureKey | null;
  pictureUrl: string | null;
}

export interface SchoolStoryOverride {
  groupId: string;
  schoolId: string;
  storyId: string;
}

export interface EssayDraft {
  id: string;
  groupId: string;
  /** 'base', 'limit:150', or 'school:<schoolId>' */
  versionKey: string;
  body: string;
  googleDocUrl: string | null;
  complete: boolean;
}
