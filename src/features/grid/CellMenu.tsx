// Written with Claude Code
// The small menu beside a grid cell (Figma "Overlay / Penn's Community
// story"): the heading "{School}: {Group}", "Same as the column" when the
// column has a story, "No story", then every story with its picture. Stories
// the school already hears in another column (main essay included) say
// "{School} already hears this". Picking a story sets it for that school only
// (school_story_override) and never fills the column; "Same as the column"
// removes the override and "No story" clears that school's cell. Main essay
// cells pick the one main essay story instead.
import { AnchoredMenu, StoryPicture, menuItemClass } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { cn } from '@/lib/cn';
import type { GridColumn } from '@/lib/repeats';
import type { Story } from '@/lib/types';

const rowClass = cn(menuItemClass, 'mx-1.5 w-[calc(100%-12px)] rounded-lg px-2.5 py-1.5');

export function CellMenu({
  anchor,
  schoolId,
  schoolName,
  column,
  currentStoryId,
  override,
  heardIds,
  stories,
  onClose,
}: {
  anchor: HTMLElement;
  schoolId: string;
  schoolName: string;
  column: GridColumn;
  currentStoryId: string | null;
  /** The cell differs from its column (its own story or No story). */
  override: boolean;
  /** Stories this school hears in the other columns. */
  heardIds: Set<string>;
  stories: Story[];
  onClose: () => void;
}) {
  const setSchoolStory = useStudentStore((s) => s.setSchoolStory);
  const setColumnStory = useStudentStore((s) => s.setColumnStory);

  const pick = (storyId: string | null) => {
    if (column.isMain) setColumnStory(column.id, storyId);
    else setSchoolStory(column.id, schoolId, storyId);
    onClose();
    anchor.focus();
  };
  const sameAsColumn = !column.isMain && !!column.storyId && !override;

  return (
    <AnchoredMenu
      anchor={anchor}
      label={`${schoolName}: ${column.name}`}
      width={280}
      onClose={onClose}
    >
      <div className="flex flex-col gap-px px-4 pt-1 pb-1.5 leading-[1.3]">
        <p className="text-13 font-semibold text-ink">
          {schoolName}: {column.name}
        </p>
        {column.isMain && <p className="text-12 text-muted">One main essay for every school</p>}
      </div>
      {!column.isMain && column.storyId && (
        <button
          type="button"
          role="menuitemradio"
          aria-checked={sameAsColumn}
          tabIndex={-1}
          onClick={() => pick(column.storyId)}
          className={rowClass}
        >
          <span className={cn('flex-1 text-12 text-ink', sameAsColumn && 'font-semibold')}>
            Same as the column
          </span>
        </button>
      )}
      {!column.isMain && (
        <button
          type="button"
          role="menuitemradio"
          aria-checked={currentStoryId === null}
          tabIndex={-1}
          onClick={() => pick(null)}
          className={rowClass}
        >
          <span
            className={cn('flex-1 text-12 text-ink', currentStoryId === null && 'font-semibold')}
          >
            No story
          </span>
        </button>
      )}
      {stories.length === 0 && <p className="px-4 py-2 text-12 text-muted">Add a story first.</p>}
      {stories.map((s) => {
        const on = s.id === currentStoryId && !sameAsColumn;
        const heard = heardIds.has(s.id);
        return (
          <button
            key={s.id}
            type="button"
            role="menuitemradio"
            aria-checked={on}
            tabIndex={-1}
            onClick={() => pick(s.id)}
            className={rowClass}
          >
            <StoryPicture
              pictureKey={s.pictureKey}
              pictureUrl={s.pictureUrl}
              tint={s.pictureTint}
              size={26}
            />
            <span className="flex min-w-0 flex-1 flex-col leading-[1.3]">
              <span className={cn('truncate text-12 text-ink', on && 'font-semibold')}>
                {s.title}
              </span>
              {heard && (
                <span className="truncate text-12 text-terracotta">
                  {schoolName} already hears this
                </span>
              )}
            </span>
          </button>
        );
      })}
    </AnchoredMenu>
  );
}
