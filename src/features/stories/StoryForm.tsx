// Written with Claude Code
// The story form shared by the Main essay step and the Add a story panel
// (BUILD_GUIDE sections 10a and 13): the StoryFields plus Save. Save stays off
// until there is a story name and at least one tag (no extra message), and
// until something changed since the last save.
import { useState, type ReactNode } from 'react';
import { Button } from '@/components';
import { StoryFields } from './StoryFields';
import { canSaveStory, emptyStoryDraft, sameStoryDraft, type StoryDraft } from './storyDraft';

export function StoryForm({
  initial,
  onSave,
  saveLabel = 'Save story',
  extraActions,
}: {
  /** The saved story (or null for a new one). Re-key the form when it changes. */
  initial: StoryDraft | null;
  /** Resolves true when saved. */
  onSave: (draft: StoryDraft) => Promise<boolean>;
  saveLabel?: string;
  /** More buttons next to Save (Cancel in the panel). */
  extraActions?: ReactNode;
}) {
  const start = initial ?? emptyStoryDraft;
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
      <StoryFields value={draft} onChange={setDraft} />
      <div className="flex items-center justify-end gap-3">
        {!changed && initial && <span className="text-13 text-muted">Saved</span>}
        {extraActions}
        <Button
          type="submit"
          variant="secondary"
          disabled={!canSaveStory(draft) || !changed || saving}
        >
          {saving ? 'Saving…' : saveLabel}
        </Button>
      </div>
    </form>
  );
}
