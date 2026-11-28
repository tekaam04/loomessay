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

export type StoryDraft = Pick<Story, 'title' | 'kind' | 'body' | 'tags' | 'pictureKey'>;

/** At least one tag is required (School view counts sides from tags; Loom never reads essays with AI). */
export const canSaveStory = (s: StoryDraft) => s.title.trim() !== '' && s.tags.length > 0;
