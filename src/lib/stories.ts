// Written with Claude Code
// Story rules (BUILD_GUIDE section 13): uploaded pictures, custom tags, the
// line under each story card, and what deleting a story clears.
import { pictureKeys, type PictureKey } from '@/styles/tokens';
import type { MainEssay, SchoolStoryOverride, Story } from './types';

export const PICTURE_MAX_BYTES = 5 * 1024 * 1024;
export const PICTURE_TYPES = ['image/jpeg', 'image/png'];

/** null when the file can be uploaded, otherwise the message to show. */
export function pictureProblem(file: Pick<File, 'type' | 'size'>): string | null {
  if (!PICTURE_TYPES.includes(file.type)) return 'Use a JPG or PNG picture.';
  if (file.size > PICTURE_MAX_BYTES) return 'Use a picture under 5 MB.';
  return null;
}

/** "+ Your own": trims and capitalizes; null when empty or already on the list (any case). */
export function customTag(input: string, existing: string[]): string | null {
  const clean = input.trim().replace(/\s+/g, ' ');
  if (!clean || clean.length > 24) return null;
  const tag = clean.charAt(0).toUpperCase() + clean.slice(1);
  return existing.some((t) => t.toLowerCase() === tag.toLowerCase()) ? null : tag;
}

/** "Main essay: tags", "Full essay: tags", "Idea: tags" or "Not used yet" (no middle dots). */
export function storyCardLine(story: Story, opts: { isMain: boolean; used: boolean }): string {
  const tags = story.tags.join(', ');
  if (opts.isMain) return `Main essay: ${tags}`;
  if (!opts.used) return 'Not used yet';
  return `${story.kind === 'essay' ? 'Full essay' : 'Idea'}: ${tags}`;
}

/** Story ids used anywhere: the main essay, a group's story, or a school-only story. */
export function usedStoryIds(
  mainEssay: Pick<MainEssay, 'storyId'> | null,
  groupStory: Record<string, string | null>,
  overrides: Pick<SchoolStoryOverride, 'storyId'>[],
): Set<string> {
  const ids = [
    mainEssay?.storyId,
    ...Object.values(groupStory),
    ...overrides.map((o) => o.storyId),
  ];
  return new Set(ids.filter((id): id is string => !!id));
}

/** Where a story is used, so a delete can clear it and Undo can put it back. */
export interface StoryUses {
  main: boolean;
  groups: string[];
  overrides: SchoolStoryOverride[];
}

export function storyUses(
  storyId: string,
  mainEssay: Pick<MainEssay, 'storyId'> | null,
  groupStory: Record<string, string | null>,
  overrides: SchoolStoryOverride[],
): StoryUses {
  return {
    main: mainEssay?.storyId === storyId,
    groups: Object.entries(groupStory)
      .filter(([, id]) => id === storyId)
      .map(([g]) => g),
    overrides: overrides.filter((o) => o.storyId === storyId),
  };
}

/**
 * The picture a new story starts with: the next of the five pictures this
 * student hasn't used, in order. Once all five are used, a picture in another
 * picture's colors (pictureTint) that no story has yet, so no two look alike.
 */
export function nextPicture(stories: Pick<Story, 'pictureKey' | 'pictureUrl' | 'pictureTint'>[]): {
  pictureKey: PictureKey;
  pictureTint: PictureKey | null;
} {
  const looks = new Set(
    stories
      .filter((s) => s.pictureKey && !s.pictureUrl)
      .map((s) => `${s.pictureKey}:${s.pictureTint ?? s.pictureKey}`),
  );
  const n = pictureKeys.length;
  for (let shift = 0; shift < n; shift++) {
    for (let i = 0; i < n; i++) {
      const key = pictureKeys[i]!;
      const tint = pictureKeys[(i + shift) % n]!;
      if (!looks.has(`${key}:${tint}`))
        return { pictureKey: key, pictureTint: shift === 0 ? null : tint };
    }
  }
  return { pictureKey: pictureKeys[0]!, pictureTint: null };
}
