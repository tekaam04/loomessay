// Written with Claude Code
// The story fields shared by the Main essay step and the Add a story panel
// (BUILD_GUIDE sections 10a and 13; Figma "Main essay" > "Your story" and
// "Overlay / Add a story 1"): story name, picture (five drawn pictures or "+"
// to upload a jpg/png up to 5 MB), Paste a full essay / Just an idea with a
// word count for essays, and the "What does it show?" tags with "+ Your own".
// "columns" is the Main essay layout; "stacked" is the side panel's single column.
import { useId, useRef, useState, type ReactNode } from 'react';
import {
  SegmentedToggle,
  StoryPicture,
  TagToggle,
  fieldLabelClass,
  textFieldClass,
} from '@/components';
import { cn } from '@/lib/cn';
import { PICTURE_TYPES, customTag, pictureProblem } from '@/lib/stories';
import type { Story } from '@/lib/types';
import { DEFAULT_TAGS, type StoryDraft } from './storyDraft';
import { pictureKeys, pictureName, type PictureKey } from '@/styles/tokens';

/** Interim count until lib/wordCount.ts (Step 7). */
const roughCount = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

const textAreaClass =
  'w-full resize-y rounded-[10px] border-[1.5px] border-muted bg-white px-3.5 py-3 font-serif text-draft text-ink outline-none focus:border-teal';

/** Upload a picture; resolves its story-pictures path, or null on failure. */
export type PictureUploader = (file: File) => Promise<string | null>;

const pickClass = (on: boolean) =>
  cn('rounded-[10px] border-2 p-[3px]', on ? 'border-ink' : 'border-transparent');

function PicturePicker({
  value,
  onChange,
  onUpload,
}: {
  value: StoryDraft;
  onChange: (patch: Partial<StoryDraft>) => void;
  onUpload?: PictureUploader;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const uploaded = !!value.pictureUrl;

  const upload = async (file: File | undefined) => {
    if (!file || !onUpload) return;
    const why = pictureProblem(file);
    setProblem(why);
    if (why) return;
    setUploading(true);
    const path = await onUpload(file);
    setUploading(false);
    if (path) onChange({ pictureUrl: path });
    else setProblem("Couldn't upload the picture. Try again.");
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cn(fieldLabelClass, 'mb-2')}>Picture</legend>
      <div className="flex flex-wrap items-center gap-2.5">
        {pictureKeys.map((k: PictureKey) => {
          const on = !uploaded && value.pictureKey === k;
          // The chosen picture keeps its tint (new colors once all five are used).
          const tint = on ? (value.pictureTint ?? null) : null;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              aria-label={pictureName(k)}
              onClick={() =>
                onChange({ pictureKey: k, pictureUrl: null, pictureTint: on ? tint : null })
              }
              className={pickClass(on)}
            >
              <StoryPicture pictureKey={k} tint={tint} />
            </button>
          );
        })}
        {uploaded && (
          <button type="button" aria-pressed aria-label="Your picture" className={pickClass(true)}>
            <StoryPicture
              pictureKey={value.pictureKey}
              pictureUrl={value.pictureUrl}
              tint={value.pictureTint}
            />
          </button>
        )}
        {onUpload && (
          <>
            <button
              type="button"
              aria-label={uploaded ? 'Upload a different picture' : 'Upload a picture'}
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="rounded-[10px] border border-dashed border-edge p-[3px] hover:bg-subtle disabled:cursor-wait"
            >
              <span className="flex size-8 items-center justify-center text-16 font-semibold text-muted">
                {uploading ? '…' : '+'}
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept={PICTURE_TYPES.join(',')}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              data-focus-skip
              onChange={(e) => {
                void upload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </>
        )}
      </div>
      {uploading && <p className="text-12 text-muted">Uploading…</p>}
      {problem && (
        <p role="alert" className="text-12 text-terracotta">
          {problem}
        </p>
      )}
    </fieldset>
  );
}

function TagPicker({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const extraTags = tags.filter((t) => !DEFAULT_TAGS.includes(t));
  const all = [...DEFAULT_TAGS, ...extraTags];

  const add = () => {
    const tag = customTag(text, all);
    if (tag) onChange([...tags, tag]);
    setText('');
    setAdding(false);
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cn(fieldLabelClass, 'mb-2')}>What does it show?</legend>
      <div className="flex flex-wrap items-center gap-2">
        {all.map((tag) => (
          <TagToggle
            key={tag}
            pressed={tags.includes(tag)}
            onToggle={(on) => onChange(on ? [...tags, tag] : tags.filter((t) => t !== tag))}
          >
            {tag}
          </TagToggle>
        ))}
        {adding ? (
          <input
            autoFocus
            data-own-escape
            aria-label="Your own tag"
            placeholder="Your own"
            maxLength={24}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={add}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              } else if (e.key === 'Escape') {
                // Close the box, not the panel.
                e.preventDefault();
                e.stopPropagation();
                setText('');
                setAdding(false);
              }
            }}
            className="h-9 w-32 rounded-xl border-[1.5px] border-teal bg-white px-3 text-14 outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="min-h-hit px-1 text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
          >
            + Your own
          </button>
        )}
      </div>
    </fieldset>
  );
}

export function StoryFields({
  value,
  onChange,
  onUpload,
  layout = 'columns',
}: {
  value: StoryDraft;
  onChange: (next: StoryDraft) => void;
  /** Enables "+" to upload a picture. */
  onUpload?: PictureUploader;
  layout?: 'columns' | 'stacked';
}) {
  const nameId = useId();
  const bodyId = useId();
  const set = (patch: Partial<StoryDraft>) => onChange({ ...value, ...patch });
  const stacked = layout === 'stacked';

  const name = (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={nameId} className={fieldLabelClass}>
        Story name
      </label>
      <input
        id={nameId}
        data-autofocus={stacked || undefined}
        className={textFieldClass}
        value={value.title}
        onChange={(e) => set({ title: e.target.value })}
      />
    </div>
  );
  const picture = <PicturePicker value={value} onChange={set} onUpload={onUpload} />;
  const tags = <TagPicker tags={value.tags} onChange={(t) => set({ tags: t })} />;
  const story: ReactNode = (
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
      {/* One text area per side so switching keeps each side's text (and its undo history). */}
      {value.kind === 'essay' ? (
        <>
          <label htmlFor={bodyId} className="sr-only">
            Your essay
          </label>
          <textarea
            key="essay"
            id={bodyId}
            value={value.body}
            onChange={(e) => set({ body: e.target.value })}
            placeholder="Paste your essay here."
            className={cn(textAreaClass, 'h-[200px]')}
          />
          <p className="text-12 text-muted">{roughCount(value.body)} words</p>
        </>
      ) : (
        <>
          <label htmlFor={bodyId} className="sr-only">
            Your idea
          </label>
          <textarea
            key="idea"
            id={bodyId}
            value={value.idea}
            onChange={(e) => set({ idea: e.target.value })}
            placeholder="Describe the moment in a sentence or two."
            className={cn(textAreaClass, 'h-[110px]')}
          />
        </>
      )}
    </div>
  );

  if (stacked)
    return (
      <div className="flex flex-col gap-5">
        {name}
        {picture}
        {story}
        {tags}
      </div>
    );

  return (
    <div className="flex gap-8">
      <div className="flex w-[380px] shrink-0 flex-col gap-5">
        {name}
        {picture}
        {tags}
      </div>
      {story}
    </div>
  );
}
