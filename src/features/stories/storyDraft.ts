// Written with Claude Code
// Story form state shared by the Main essay step and the Add a story panel.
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
export type StoryDraft = Pick<
  Story,
  'title' | 'kind' | 'body' | 'tags' | 'pictureKey' | 'pictureUrl'
>;

/** At least one tag is required (School view counts sides from tags; Loom never reads essays with AI). */
export const canSaveStory = (s: StoryDraft) => s.title.trim() !== '' && s.tags.length > 0;

/** A new story: full essay, radio picture, no tags yet. */
export const emptyStoryDraft: StoryDraft = {
  title: '',
  kind: 'essay',
  body: '',
  tags: [],
  pictureKey: 'radio',
  pictureUrl: null,
};

/** The editable fields of a saved story. */
export const draftFromStory = (s: Story): StoryDraft => ({
  title: s.title,
  kind: s.kind,
  body: s.body,
  tags: [...s.tags],
  pictureKey: s.pictureKey,
  pictureUrl: s.pictureUrl,
});

export const sameStoryDraft = (a: StoryDraft, b: StoryDraft) =>
  a.title === b.title &&
  a.kind === b.kind &&
  a.body === b.body &&
  a.pictureKey === b.pictureKey &&
  a.pictureUrl === b.pictureUrl &&
  a.tags.length === b.tags.length &&
  a.tags.every((t, i) => t === b.tags[i]);
