// Written with Claude Code
// Add a story / Edit story side panel (BUILD_GUIDE section 13; Figma
// "Overlay / Add a story 1"). It reuses the StoryForm from the Main essay step
// in its one-column layout, with Cancel and Save story stuck to the bottom.
import { Button, SidePanel } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import type { Story } from '@/lib/types';
import { StoryForm } from './StoryForm';
import { draftFromStory } from './storyDraft';

export function StoryPanel({
  open,
  story,
  onClose,
}: {
  open: boolean;
  /** The story to edit, or null to add one. */
  story: Story | null;
  onClose: () => void;
}) {
  const saveStory = useStudentStore((s) => s.saveStory);
  const uploadPicture = useStudentStore((s) => s.uploadPicture);

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={story ? 'Edit story' : 'Add a story'}
      closeLabel="Close"
      size="wide"
    >
      <StoryForm
        key={story?.id ?? 'new'}
        layout="stacked"
        stickyActions
        saveVariant="primary"
        initial={story ? draftFromStory(story) : null}
        onUpload={uploadPicture}
        onSave={async (draft) => {
          const id = await saveStory(draft, story?.id);
          if (id) onClose();
          return !!id;
        }}
        extraActions={
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        }
      />
    </SidePanel>
  );
}
