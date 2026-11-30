// Written with Claude Code
// The Stories list on Stories by school (BUILD_GUIDE sections 12 and 13; Figma
// "Story / shop"): each card shows its picture, title and "Main essay: tags",
// "Full essay: tags", "Idea: tags" or "Not used yet". Each card's ⋮ opens Edit
// and Delete (Delete has Undo). "+ Add a story" opens the side panel.
import { useCallback, useState, type ReactNode } from 'react';
import { AnchoredMenu, IconMore, StoryPicture, menuItemClass } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { cn } from '@/lib/cn';
import { storyCardLine, usedStoryIds } from '@/lib/stories';
import type { Story } from '@/lib/types';
import { StoryPanel } from '@/features/stories/StoryPanel';

function StoryMenu({
  anchor,
  story,
  onEdit,
  onClose,
}: {
  anchor: HTMLElement;
  story: Story;
  onEdit: () => void;
  onClose: () => void;
}) {
  const deleteStory = useStudentStore((s) => s.deleteStory);
  return (
    <AnchoredMenu anchor={anchor} label={`${story.title} options`} width={160} onClose={onClose}>
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        className={cn(menuItemClass, 'text-ink')}
        onClick={() => {
          onClose();
          onEdit();
        }}
      >
        Edit
      </button>
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        className={cn(menuItemClass, 'text-terracotta')}
        onClick={() => {
          onClose();
          deleteStory(story.id);
        }}
      >
        Delete
      </button>
    </AnchoredMenu>
  );
}

/** One story card. `wrap` lets the grid make the card draggable. */
export function StoryCard({
  story,
  line,
  faded,
  onEdit,
  dragHandleProps,
  className,
}: {
  story: Story;
  line: string;
  faded?: boolean;
  onEdit: () => void;
  /** Spread onto the card body when the grid makes it draggable. */
  dragHandleProps?: Record<string, unknown>;
  className?: string;
}) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const closeMenu = useCallback(() => setMenuAnchor(null), []);
  return (
    <div
      className={cn(
        'group relative flex items-center rounded-[10px] border border-border bg-white transition-opacity',
        faded && 'opacity-40',
        className,
      )}
      data-story-id={story.id}
    >
      <div
        {...dragHandleProps}
        className={cn(
          'flex min-w-0 flex-1 items-center gap-2.5 py-2 pl-2.5',
          dragHandleProps && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        <StoryPicture
          pictureKey={story.pictureKey}
          pictureUrl={story.pictureUrl}
          tint={story.pictureTint}
        />
        <div className="flex min-w-0 flex-col gap-0.5 leading-[1.3]">
          <p className="truncate text-13 font-semibold text-ink">{story.title}</p>
          <p className="truncate text-12 text-muted">{line}</p>
        </div>
      </div>
      <button
        type="button"
        aria-label={`${story.title} options`}
        aria-haspopup="menu"
        aria-expanded={!!menuAnchor}
        onClick={(e) => setMenuAnchor(e.currentTarget)}
        className="inline-flex size-hit shrink-0 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
      >
        <IconMore size={16} />
      </button>
      {menuAnchor && (
        <StoryMenu anchor={menuAnchor} story={story} onEdit={onEdit} onClose={closeMenu} />
      )}
    </div>
  );
}

export function StoriesList({
  isFaded,
  renderCard,
}: {
  /** School view: stories that school won't hear. */
  isFaded?: (storyId: string) => boolean;
  /** The grid wraps each card to make it draggable. */
  renderCard?: (
    story: Story,
    card: (dragHandleProps?: Record<string, unknown>) => ReactNode,
  ) => ReactNode;
}) {
  const stories = useStudentStore((s) => s.stories);
  const mainEssay = useStudentStore((s) => s.mainEssay);
  const groupStory = useStudentStore((s) => s.groupStory);
  const overrides = useStudentStore((s) => s.overrides);
  const used = usedStoryIds(mainEssay, groupStory, overrides);
  // Main essay story first, then the rest in the order they were added.
  const ordered = [...stories].sort(
    (a, b) => Number(b.id === mainEssay?.storyId) - Number(a.id === mainEssay?.storyId),
  );

  const [panel, setPanel] = useState<{ story: Story | null } | null>(null);

  return (
    <section aria-label="Stories" className="flex flex-col gap-3">
      <h2 className="text-14 font-semibold text-muted-strong">Stories</h2>
      {ordered.length === 0 && (
        <p className="text-13 text-muted">No stories yet. Add one, then drag it onto an essay.</p>
      )}
      <ul className="flex flex-col gap-3">
        {ordered.map((s) => {
          const card = (dragHandleProps?: Record<string, unknown>) => (
            <StoryCard
              story={s}
              line={storyCardLine(s, { isMain: s.id === mainEssay?.storyId, used: used.has(s.id) })}
              faded={isFaded?.(s.id)}
              onEdit={() => setPanel({ story: s })}
              dragHandleProps={dragHandleProps}
            />
          );
          return <li key={s.id}>{renderCard ? renderCard(s, card) : card()}</li>;
        })}
      </ul>
      <button
        type="button"
        onClick={() => setPanel({ story: null })}
        className="min-h-hit self-start px-1 text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
      >
        + Add a story
      </button>
      <StoryPanel open={!!panel} story={panel?.story ?? null} onClose={() => setPanel(null)} />
    </section>
  );
}
