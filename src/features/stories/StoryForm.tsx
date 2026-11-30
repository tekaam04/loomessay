// Written with Claude Code
// The story form shared by the Main essay step and the Add a story panel
// (BUILD_GUIDE sections 10a and 13): the StoryFields plus Save. Save stays off
// until there is a story name and at least one tag (no extra message), and
// until something changed since the last save. A new story starts on the
// next picture this student hasn't used (newStoryDraft).
import { useState, type ReactNode } from 'react';
import { Button } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { cn } from '@/lib/cn';
import { StoryFields, type PictureUploader } from './StoryFields';
import { canSaveStory, newStoryDraft, sameStoryDraft, type StoryDraft } from './storyDraft';

export function StoryForm({
  initial,
  onSave,
  onUpload,
  saveLabel = 'Save story',
  saveVariant = 'secondary',
  extraActions,
  layout = 'columns',
  stickyActions = false,
}: {
  /** The saved story (or null for a new one). Re-key the form when it changes. */
  initial: StoryDraft | null;
  /** Resolves true when saved. */
  onSave: (draft: StoryDraft) => Promise<boolean>;
  onUpload?: PictureUploader;
  saveLabel?: string;
  saveVariant?: 'primary' | 'secondary';
  /** More buttons next to Save (Cancel in the panel). */
  extraActions?: ReactNode;
  layout?: 'columns' | 'stacked';
  /** Side panel: the buttons stick to the bottom of the panel while the fields scroll. */
  stickyActions?: boolean;
}) {
  const stories = useStudentStore((s) => s.stories);
  // Worked out once, when the form opens.
  const [start] = useState<StoryDraft>(() => initial ?? newStoryDraft(stories));
  const [draft, setDraft] = useState<StoryDraft>(start);
  const [saved, setSaved] = useState<StoryDraft>(start);
  const [saving, setSaving] = useState(false);
  const changed = !sameStoryDraft(draft, saved);

  return (
    <form
      className="flex flex-col gap-[18px]"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!canSaveStory(draft) || !changed || saving) return;
        setSaving(true);
        const ok = await onSave(draft);
        setSaving(false);
        if (ok) setSaved(draft);
      }}
    >
      <StoryFields value={draft} onChange={setDraft} onUpload={onUpload} layout={layout} />
      <div
        className={cn(
          'flex items-center justify-end gap-3',
          stickyActions &&
            'sticky bottom-0 z-10 -mx-7 -mb-6 border-t border-border bg-white px-7 py-4',
        )}
      >
        {!changed && initial && !stickyActions && <span className="text-13 text-muted">Saved</span>}
        {extraActions}
        <Button
          type="submit"
          variant={saveVariant}
          disabled={!canSaveStory(draft) || !changed || saving}
        >
          {saving ? 'Saving…' : saveLabel}
        </Button>
      </div>
    </form>
  );
}
