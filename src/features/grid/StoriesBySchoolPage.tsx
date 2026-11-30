// Written with Claude Code
// Stories by school: setup step 4, Edit setup, and the daily tab
// (BUILD_GUIDE section 12). Drag a story card onto a column header or any of
// its cells to set that column's story. School view is a mode of this page,
// ?view=<schoolId> (section 14); the sidebar keeps "Stories by school" current.
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BottomBar, Page, StoryPicture, TextLink } from '@/components';
import { StepBar } from '@/app/StepBar';
import { useStudentData, useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { cn } from '@/lib/cn';
import { hasOpenItems, openItems, openItemsLines, openItemsStatus } from '@/lib/openItems';
import { buildSchoolView } from '@/lib/schoolView';
import type { Story } from '@/lib/types';
import { StoriesGrid } from './StoriesGrid';
import { FinishSetupDialog } from './FinishSetupDialog';
import { SchoolViewCard } from './SchoolViewCard';
import { StoriesList } from './StoriesList';
import { gridPath, schoolViewHref, type GridMode } from './paths';
import { useGrid } from './useGrid';
import { ViewAs } from './ViewAs';

/** Pointer first (exact target under the cursor), then overlap for keyboard drags. */
const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

function DraggableStory({
  story,
  card,
}: {
  story: Story;
  card: (dragHandleProps?: Record<string, unknown>) => ReactNode;
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: `story:${story.id}`,
    data: { storyId: story.id },
  });
  return (
    <div
      ref={setNodeRef}
      className={isDragging ? 'opacity-40' : undefined}
      aria-roledescription="draggable story"
    >
      {card({
        ...attributes,
        ...listeners,
        'aria-label': `${story.title}. Press Space to pick up, then drop it on an essay.`,
      })}
    </div>
  );
}

export default function StoriesBySchoolPage({ mode }: { mode: GridMode }) {
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const finishSetup = useUserStore((s) => s.finishSetup);
  const warnOnRepeat = useUserStore((s) => s.profile?.warnOnRepeat ?? true);
  const setColumnStory = useStudentStore((s) => s.setColumnStory);
  const [params] = useSearchParams();
  const { grid: fullGrid, schools, stories, storyById } = useGrid();
  // "Warn me when one school hears a story twice" off: no repeat marks.
  const grid = warnOnRepeat
    ? fullGrid
    : { ...fullGrid, repeats: [], repeatSchoolIds: new Set<string>() };

  const viewId = params.get('view');
  // "Change" in the essay editor opens the grid at that essay's column.
  const columnParam = params.get('column');
  useEffect(() => {
    if (!ready || !columnParam) return;
    document
      .querySelector(`[data-column-id="${CSS.escape(columnParam)}"]`)
      ?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [ready, columnParam]);
  const focus = viewId ? schools.find((s) => s.id === viewId) : undefined;
  const schoolView = focus ? buildSchoolView(grid, focus.id, stories) : null;

  const [dragStory, setDragStory] = useState<Story | null>(null);
  const [dropColumnId, setDropColumnId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  );
  const columnOf = (e: DragOverEvent | DragEndEvent) =>
    (e.over?.data.current?.columnId as string | undefined) ?? null;
  const onDragEnd = (e: DragEndEvent) => {
    const columnId = columnOf(e);
    const storyId = e.active.data.current?.storyId as string | undefined;
    setDragStory(null);
    setDropColumnId(null);
    const column = grid.columns.find((c) => c.id === columnId);
    if (storyId && column?.needsStory) setColumnStory(column.id, storyId);
  };

  // Finishing setup (section 12): open items are reported, never required.
  const open = openItems(grid);
  const status = openItemsStatus(open);
  const [confirming, setConfirming] = useState(false);
  const finish = () => {
    finishSetup();
    navigate('/home');
  };
  const shortName = (id: string) => schools.find((s) => s.id === id)?.shortName ?? 'One school';

  const bottomBar =
    mode === 'daily' ? (
      <BottomBar status={status} statusLeft />
    ) : (
      <StepBar
        mode={mode}
        status={status}
        statusLeft
        action={{
          label: 'Finish setup',
          disabled: !open.hasAnyStory,
          disabledNote: 'Place a story to finish',
          onClick: () => (hasOpenItems(open) ? setConfirming(true) : finish()),
        }}
      />
    );

  const base = focus ? `School view: ${focus.shortName}` : 'Stories by school';
  return (
    <Page
      title={mode === 'edit' ? `Edit setup: ${base}` : base}
      heading={focus ? `Stories by school: ${focus.shortName}'s view` : 'Stories by school'}
      className="bg-dot-grid"
      actions={ready ? <ViewAs mode={mode} schools={schools} current={focus?.id} /> : undefined}
      bottomBar={bottomBar}
    >
      {!ready ? (
        <p role="status" className="text-14 text-muted">
          Loading your stories…
        </p>
      ) : (
        <>
          {viewId && !focus && (
            <p className="mb-4 text-muted">
              We couldn't find that school.{' '}
              <TextLink to={gridPath(mode)}>Show all schools</TextLink>
            </p>
          )}
          <DndContext
            sensors={sensors}
            collisionDetection={collision}
            onDragStart={(e) =>
              setDragStory(storyById.get(e.active.data.current?.storyId as string) ?? null)
            }
            onDragOver={(e) => setDropColumnId(columnOf(e))}
            onDragEnd={onDragEnd}
            onDragCancel={() => {
              setDragStory(null);
              setDropColumnId(null);
            }}
          >
            <div
              className={cn(
                'grid items-start gap-8 pt-4',
                // School view: room for the "{School} reads N essays" card (Figma 330 px).
                focus ? 'grid-cols-[330px_minmax(0,1fr)]' : 'grid-cols-[236px_minmax(0,1fr)]',
              )}
            >
              <div className="flex flex-col gap-6">
                <StoriesList
                  isFaded={schoolView ? (id) => !schoolView.heard.has(id) : undefined}
                  renderCard={(story, card) => <DraggableStory story={story} card={card} />}
                />
                {focus && schoolView && (
                  <SchoolViewCard schoolName={focus.shortName} view={schoolView} />
                )}
              </div>
              <StoriesGrid
                grid={grid}
                schools={schools}
                stories={stories}
                storyById={storyById}
                schoolHref={(id) => schoolViewHref(mode, id)}
                dropColumnId={dropColumnId ?? (dragStory ? null : columnParam)}
                focusSchoolId={focus?.id}
              />
            </div>
            <DragOverlay dropAnimation={null}>
              {dragStory ? (
                <div className="flex w-[236px] items-center gap-2.5 rounded-[10px] border border-border bg-white px-2.5 py-2 shadow-[0_8px_16px_rgb(43_36_32/0.18)]">
                  <StoryPicture
                    pictureKey={dragStory.pictureKey}
                    pictureUrl={dragStory.pictureUrl}
                    tint={dragStory.pictureTint}
                  />
                  <span className="truncate text-13 font-semibold">{dragStory.title}</span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
          <FinishSetupDialog
            open={confirming}
            lines={openItemsLines(open, shortName)}
            onFinish={finish}
            onClose={() => setConfirming(false)}
          />
        </>
      )}
    </Page>
  );
}
