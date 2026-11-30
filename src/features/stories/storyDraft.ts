// Written with Claude Code
// Story form state shared by the Main essay step and the Add a story panel.
import { nextPicture } from '@/lib/stories';
import type { Story } from '@/lib/types';

export const DEFAULT_TAGS = [
  'Leadership',
  'Family',
  'Curiosity',
  'Culture',
  'Resilience',
  'Creativity',
];

/** pictureUrl is the uploaded picture's story-pictures path; it wins over pictureKey when set. */
/**
 * body (full essay) and idea are kept side by side: switching "Paste a full
 * essay / Just an idea" only changes kind, never clears either text. kind is
 * the side showing when the story is saved.
 */
export type StoryDraft = Pick<
  Story,
  'title' | 'kind' | 'body' | 'idea' | 'tags' | 'pictureKey' | 'pictureUrl' | 'pictureTint'
>;

/** The text field for each side of the switch. */
export const textKey = (kind: Story['kind']): 'body' | 'idea' =>
  kind === 'essay' ? 'body' : 'idea';

/** At least one tag is required (School view counts sides from tags; Loom never reads essays with AI). */
export const canSaveStory = (s: StoryDraft) => s.title.trim() !== '' && s.tags.length > 0;

/**
 * A new story: full essay, no tags yet, and the next picture this student
 * hasn't used (in another picture's colors once all five are used).
 */
export const newStoryDraft = (
  stories: Pick<Story, 'pictureKey' | 'pictureUrl' | 'pictureTint'>[],
): StoryDraft => ({
  title: '',
  kind: 'essay',
  body: '',
  idea: '',
  tags: [],
  ...nextPicture(stories),
  pictureUrl: null,
});

/** The editable fields of a saved story. */
export const draftFromStory = (s: Story): StoryDraft => ({
  title: s.title,
  kind: s.kind,
  body: s.body,
  idea: s.idea,
  tags: [...s.tags],
  pictureKey: s.pictureKey,
  pictureUrl: s.pictureUrl,
  pictureTint: s.pictureTint ?? null,
});

export const sameStoryDraft = (a: StoryDraft, b: StoryDraft) =>
  a.title === b.title &&
  a.kind === b.kind &&
  a.body === b.body &&
  a.idea === b.idea &&
  a.pictureKey === b.pictureKey &&
  a.pictureUrl === b.pictureUrl &&
  (a.pictureTint ?? null) === (b.pictureTint ?? null) &&
  a.tags.length === b.tags.length &&
  a.tags.every((t, i) => t === b.tags[i]);
