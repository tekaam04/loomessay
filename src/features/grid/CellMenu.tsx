// Written with Claude Code
// The small menu beside a grid cell (Figma "Overlay / Penn's Community
// story"): "{School}: {Group}", "Story for {School} only", then every story
// with its picture; the group's own story says "Same as other schools".
// Picking a different story writes school_story_override; picking the group's
// story removes it. Main essay cells pick the one main essay story instead.
import { AnchoredMenu, StoryPicture, menuItemClass } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { cn } from '@/lib/cn';
import type { GridColumn } from '@/lib/repeats';
import type { Story } from '@/lib/types';

export function CellMenu({
  anchor,
  schoolId,
  schoolName,
  column,
  currentStoryId,
  stories,
  onClose,
}: {
  anchor: HTMLElement;
  schoolId: string;
  schoolName: string;
  column: GridColumn;
  currentStoryId: string | null;
  stories: Story[];
  onClose: () => void;
}) {
  const setSchoolStory = useStudentStore((s) => s.setSchoolStory);
  const setColumnStory = useStudentStore((s) => s.setColumnStory);

  const pick = (storyId: string) => {
    if (column.isMain) setColumnStory(column.id, storyId);
    else setSchoolStory(column.id, schoolId, storyId);
    onClose();
    anchor.focus();
  };

  return (
    <AnchoredMenu
      anchor={anchor}
      label={`${schoolName}: ${column.name}`}
      width={270}
      onClose={onClose}
    >
      <div className="flex flex-col gap-px px-4 pt-1 pb-1.5 leading-[1.3]">
        <p className="text-13 font-semibold text-ink">
          {schoolName}: {column.name}
        </p>
        <p className="text-12 text-muted">
          {column.isMain ? 'One main essay for every school' : `Story for ${schoolName} only`}
        </p>
      </div>
      {stories.length === 0 && <p className="px-4 py-2 text-12 text-muted">Add a story first.</p>}
      {stories.map((s) => {
        const on = s.id === currentStoryId;
        return (
          <button
            key={s.id}
            type="button"
            role="menuitemradio"
            aria-checked={on}
            tabIndex={-1}
            onClick={() => pick(s.id)}
            className={cn(menuItemClass, 'mx-1.5 w-[calc(100%-12px)] rounded-lg px-2.5 py-1.5')}
          >
            <StoryPicture pictureKey={s.pictureKey} pictureUrl={s.pictureUrl} size={26} />
            <span className={cn('min-w-0 flex-1 truncate text-12 text-ink', on && 'font-semibold')}>
              {s.title}
            </span>
            {!column.isMain && s.id === column.storyId && (
              <span className="shrink-0 text-12 font-semibold text-muted">
                Same as other schools
              </span>
            )}
          </button>
        );
      })}
    </AnchoredMenu>
  );
}
