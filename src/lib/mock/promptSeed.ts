// Written with Claude Code
// Helpers for writing seed prompts. Every seed prompt was checked on 2026-11-29
// against the school's own admissions site for the 2026–27 cycle (sourceUrls).
// Prompt ids are stable: a removed prompt's id is never reused, so a student's
// prompt_placements never point at a different prompt after a reseed.
// Schools whose prompts Loom couldn't verify have none here: they are marked
// needsStudentPrompts and each student adds their own (BUILD_GUIDE section 10).
import type { SchoolPrompt } from '@/lib/types';

export const VERIFIED_ON = '2026-11-29';

export type RawPrompt = Omit<SchoolPrompt, 'schoolId' | 'sourceUrl' | 'verifiedOn' | 'addedBy'>;

/** One seed prompt. `id` is '<school id>-<n>'. */
export const p = (
  id: string,
  wordLimit: number,
  expectedGroup: SchoolPrompt['expectedGroup'],
  text: string,
): RawPrompt => ({ id, wordLimit, expectedGroup, text });

const schoolIdOf = (promptId: string) => promptId.replace(/-\d+$/, '');

/** Attach school id, source page and verified date to the raw prompts. */
export const toSchoolPrompts = (
  raw: RawPrompt[],
  sourceUrls: Record<string, string>,
): SchoolPrompt[] =>
  raw.map((prompt) => {
    const schoolId = schoolIdOf(prompt.id);
    const sourceUrl = sourceUrls[schoolId];
    if (!sourceUrl) throw new Error(`No source URL for ${schoolId}`);
    return {
      ...prompt,
      schoolId,
      addedBy: null,
      sourceUrl,
      verifiedOn: VERIFIED_ON,
    };
  });
