// Written with Claude Code
// The story fields shared by the Main essay step and the Add a story panel
// (BUILD_GUIDE sections 10a and 13; Figma "Main essay" > "Your story"):
// story name, picture, Paste a full essay / Just an idea, and tags.
import { useId } from 'react';
import {
  SegmentedToggle,
  StoryPicture,
  TagToggle,
  fieldLabelClass,
  textFieldClass,
} from '@/components';
import { cn } from '@/lib/cn';
import type { Story } from '@/lib/types';
import { DEFAULT_TAGS, type StoryDraft } from './storyDraft';
import { pictureKeys, pictureName, type PictureKey } from '@/styles/tokens';

/** Interim count until lib/wordCount.ts (Step 7). */
const roughCount = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

export function StoryFields({
  value,
  onChange,
}: {
  value: StoryDraft;
  onChange: (next: StoryDraft) => void;
}) {
  const nameId = useId();
  const bodyId = useId();
  const set = (patch: Partial<StoryDraft>) => onChange({ ...value, ...patch });
  const toggleTag = (tag: string, on: boolean) =>
    set({ tags: on ? [...value.tags, tag] : value.tags.filter((t) => t !== tag) });
  const extraTags = value.tags.filter((t) => !DEFAULT_TAGS.includes(t));

  return (
    <div className="flex gap-8">
      <div className="flex w-[380px] shrink-0 flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className={fieldLabelClass}>
            Story name
          </label>
          <input
            id={nameId}
            className={textFieldClass}
            value={value.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className={cn(fieldLabelClass, 'mb-2')}>Picture</legend>
          <div className="flex items-center gap-2.5">
            {pictureKeys.map((k: PictureKey) => (
              <button
                key={k}
                type="button"
                aria-pressed={value.pictureKey === k}
                aria-label={pictureName(k)}
                onClick={() => set({ pictureKey: k })}
                className={cn(
                  'rounded-[10px] p-[3px]',
                  value.pictureKey === k ? 'border-2 border-ink' : 'border-2 border-transparent',
                )}
              >
                <StoryPicture pictureKey={k} />
              </button>
            ))}
            <button
              type="button"
              aria-label="Upload a picture"
              className="flex size-[42px] items-center justify-center rounded-[10px] border border-dashed border-edge text-16 font-semibold text-muted"
            >
              +
            </button>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className={cn(fieldLabelClass, 'mb-2')}>What does it show?</legend>
          <div className="flex flex-wrap items-center gap-2">
            {[...DEFAULT_TAGS, ...extraTags].map((tag) => (
              <TagToggle
                key={tag}
                pressed={value.tags.includes(tag)}
                onToggle={(on) => toggleTag(tag, on)}
              >
                {tag}
              </TagToggle>
            ))}
            <button
              type="button"
              className="min-h-hit px-1 text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
            >
              + Your own
            </button>
          </div>
        </fieldset>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <SegmentedToggle<Story['kind']>
          fill
          label="Story type"
          value={value.kind}
          onChange={(kind) => set({ kind })}
          options={[
            { value: 'essay', label: 'Paste a full essay' },
            { value: 'idea', label: 'Just an idea' },
          ]}
        />
        <label htmlFor={bodyId} className="sr-only">
          {value.kind === 'essay' ? 'Your essay' : 'Your idea'}
        </label>
        <textarea
          id={bodyId}
          value={value.body}
          onChange={(e) => set({ body: e.target.value })}
          placeholder={
            value.kind === 'essay'
              ? 'Paste your essay here.'
              : 'Describe the moment in a sentence or two.'
          }
          className={cn(
            'w-full resize-y rounded-[10px] border-[1.5px] border-muted bg-white px-3.5 py-3 font-serif text-draft text-ink outline-none focus:border-teal',
            value.kind === 'essay' ? 'h-[200px]' : 'h-[110px]',
          )}
        />
        {value.kind === 'essay' && (
          <p className="text-12 text-muted">{roughCount(value.body)} words</p>
        )}
      </div>
    </div>
  );
}
