// Written with Claude Code
// Helpers for writing seed prompts. Every seed prompt was checked on 2026-11-29
// against the school's own admissions site for the 2026–27 cycle (sourceUrls).
// Prompt ids are stable: a removed prompt's id is never reused, so a student's
// prompt_placements never point at a different prompt after a reseed.
import type { SchoolPrompt } from '@/lib/types';

export const VERIFIED_ON = '2026-11-29';

export type RawPrompt = Omit<SchoolPrompt, 'schoolId' | 'sourceUrl' | 'verifiedOn' | 'addedBy'> & {
  /** true = the school does not publish this prompt's text; kept from the old seed for a hand check. */
  unverified?: boolean;
};

/** One seed prompt. `id` is '<school id>-<n>'. */
export const p = (
  id: string,
  wordLimit: number,
  expectedGroup: SchoolPrompt['expectedGroup'],
  text: string,
  opts: { unverified?: boolean } = {},
): RawPrompt => ({ id, wordLimit, expectedGroup, text, ...opts });

const schoolIdOf = (promptId: string) => promptId.replace(/-\d+$/, '');

/** Attach school id, source page and verified date to the raw prompts. */
export const toSchoolPrompts = (
  raw: RawPrompt[],
  sourceUrls: Record<string, string>,
): SchoolPrompt[] =>
  raw.map(({ unverified, ...prompt }) => {
    const schoolId = schoolIdOf(prompt.id);
    const sourceUrl = sourceUrls[schoolId];
    if (!sourceUrl) throw new Error(`No source URL for ${schoolId}`);
    return {
      ...prompt,
      schoolId,
      addedBy: null,
      sourceUrl,
      verifiedOn: unverified ? null : VERIFIED_ON,
    };
  });
