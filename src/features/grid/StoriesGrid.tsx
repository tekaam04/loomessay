// Written with Claude Code
// Stories by school grid (BUILD_GUIDE section 12; Figma "Stories by school"
// frames). Rows are the student's schools (first 8, then "+ N more schools");
// columns are the fixed Main essay column, then the essay groups. A cell
// exists only where the school asks for that essay: dashed when it needs a
// story, tinted with the story's picture three times when filled, "short" for
// Short answers, "own app" for own-application schools, terracotta outline for
// the same story twice. A cell just shows its story (no "only" marks). Column
// headers show the column's story (⋮ "Remove from column") or, without one, the
// pictures of the stories its schools hear (up to 3). Column headers and cells
// are drop targets for stories; clicking a cell opens CellMenu. School view
// (focusSchoolId) fades the rest.
import { useDroppable } from '@dnd-kit/core';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnchoredMenu, IconMore, StoryPicture, menuItemClass, storyTintClass } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { cn } from '@/lib/cn';
import { openItems } from '@/lib/openItems';
import { formatDeadlineDate } from '@/lib/timezone';
import { useUserStore } from '@/app/userStore';
import type { GridCell, GridColumn, GridData } from '@/lib/repeats';
import type { Story } from '@/lib/types';
import type { CatalogSchool } from '@/app/studentStore';
import { CellMenu } from './CellMenu';

const FIRST_ROWS = 8;
/** Notes under the grid before "and N more". */
const MAX_NOTES = 3;
/** Cells fill their column and are at least 56 px tall (section 12, "Size and signage"). */
const CELL = 'h-14 w-full min-w-[81px] rounded-lg';
const SCHOOL_COL = 140;
/** Narrowest a column gets before the grid scrolls sideways (school column stays put). */
const MIN_COL = 100;

/** Drop target ids: the column header and every cell carry their column. */
const columnDropId = (columnId: string) => `col:${columnId}`;
const cellDropId = (columnId: string, schoolId: string) => `cell:${columnId}:${schoolId}`;

function useColumnDrop(id: string, column: GridColumn) {
  return useDroppable({ id, data: { columnId: column.id }, disabled: !column.needsStory });
}

function Pictures({ story }: { story: Story }) {
  return (
    <span className="flex items-center justify-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <StoryPicture
          key={i}
          pictureKey={story.pictureKey}
          pictureUrl={story.pictureUrl}
          tint={story.pictureTint}
          variant="glyph"
          size={24}
        />
      ))}
    </span>
  );
}

/** Pictures of the stories a column's schools hear, when the column has no story of its own. */
const MAX_HEADER_PICTURES = 3;

function ColumnHeader({
  column,
  story,
  usedStories,
  dropping,
  faded,
  onMenu,
}: {
  column: GridColumn;
  story: Story | undefined;
  usedStories: Story[];
  dropping: boolean;
  faded: boolean;
  onMenu: (anchor: HTMLElement) => void;
}) {
  const { setNodeRef } = useColumnDrop(columnDropId(column.id), column);
  let line: ReactNode;
  if (!column.needsStory) line = 'no story';
  else if (story)
    line = (
      <>
        <StoryPicture
          pictureKey={story.pictureKey}
          pictureUrl={story.pictureUrl}
          tint={story.pictureTint}
          size={14}
        />
        <span className="min-w-0 truncate" title={story.title}>
          {story.title}
        </span>
      </>
    );
  else if (usedStories.length > 0)
    line = (
      <span
        className="flex items-center gap-1"
        role="img"
        aria-label={usedStories
          .slice(0, MAX_HEADER_PICTURES)
          .map((x) => x.title)
          .join(', ')}
      >
        {usedStories.slice(0, MAX_HEADER_PICTURES).map((x) => (
          <StoryPicture
            key={x.id}
            pictureKey={x.pictureKey}
            pictureUrl={x.pictureUrl}
            tint={x.pictureTint}
            size={14}
          />
        ))}
      </span>
    );
  else line = 'drop a story';
  return (
    <th
      ref={setNodeRef}
      scope="col"
      data-column-id={column.id}
      className={cn(
        'rounded-md px-1 pt-1 pb-3 text-left align-top font-normal transition-[opacity,background-color]',
        dropping && 'bg-teal-tint',
        faded && 'opacity-35',
      )}
    >
      <span className="flex min-w-0 items-start gap-1">
        <span className="min-w-0 flex-1 text-13 leading-[1.3] font-semibold text-ink">
          {column.name}
        </span>
        {story && (
          <button
            type="button"
            aria-label={`${column.name} column options`}
            aria-haspopup="menu"
            onClick={(e) => onMenu(e.currentTarget)}
            className="-my-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
          >
            <IconMore size={14} />
          </button>
        )}
      </span>
      <span className="mt-1 flex min-w-0 items-center gap-1 text-12 leading-[1.1] whitespace-nowrap text-muted">
        {line}
      </span>
    </th>
  );
}

function Cell({
  column,
  cell,
  school,
  story,
  dropping,
  onOpen,
}: {
  column: GridColumn;
  cell: GridCell;
  school: CatalogSchool;
  story: Story | undefined;
  dropping: boolean;
  onOpen: (anchor: HTMLElement) => void;
}) {
  const { setNodeRef } = useColumnDrop(cellDropId(column.id, school.id), column);
  let body: ReactNode = null;

  if (cell.kind === 'own-app' || cell.kind === 'short') {
    body = (
      <span
        className={cn(CELL, 'flex items-center bg-subtle px-2 text-12 text-muted')}
        title={cell.kind === 'short' ? `${school.shortName}: Short answers` : undefined}
      >
        {cell.kind === 'own-app' ? 'own app' : 'short'}
      </span>
    );
  } else if (cell.kind === 'story') {
    const label = story
      ? `${school.shortName}, ${column.name}: ${story.title}${cell.repeat ? ', same story twice' : ''}`
      : `${school.shortName}, ${column.name}: needs a story`;
    body = (
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        onClick={(e) => onOpen(e.currentTarget)}
        className={cn(
          CELL,
          'relative flex items-center justify-center transition-colors hover:brightness-95',
          story
            ? story.pictureKey && !story.pictureUrl
              ? storyTintClass[story.pictureTint ?? story.pictureKey]
              : 'bg-subtle'
            : 'border border-dashed border-edge bg-white/60 hover:bg-white',
          cell.repeat && 'border-[2.5px] border-terracotta',
          dropping && 'ring-2 ring-teal ring-offset-1',
        )}
      >
        {story && <Pictures story={story} />}
      </button>
    );
  }

  return (
    <td ref={setNodeRef} className="px-1 py-1">
      {body ?? (
        // Dashed-free empty slot: the school doesn't ask for this essay.
        <span className={cn(CELL, 'block', dropping && 'bg-teal-tint/50')} />
      )}
    </td>
  );
}

export function StoriesGrid({
  grid,
  schools,
  storyById,
  stories,
  schoolHref,
  dropColumnId,
  focusSchoolId,
}: {
  grid: GridData;
  schools: CatalogSchool[];
  storyById: Map<string, Story>;
  stories: Story[];
  schoolHref: (schoolId: string) => string;
  /** The column a story is being dragged over. */
  dropColumnId: string | null;
  /** School view: fade every other row and the columns this school doesn't ask for. */
  focusSchoolId?: string;
}) {
  const timeZone = useUserStore((s) => s.profile?.timeZone ?? 'America/New_York');
  const [expanded, setExpanded] = useState(false);
  const [menu, setMenu] = useState<{
    anchor: HTMLElement;
    schoolId: string;
    columnId: string;
  } | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const [headerMenu, setHeaderMenu] = useState<{ anchor: HTMLElement; columnId: string } | null>(
    null,
  );
  const closeHeaderMenu = useCallback(() => setHeaderMenu(null), []);
  const setColumnStory = useStudentStore((s) => s.setColumnStory);
  const focusRowRef = useRef<HTMLTableRowElement>(null);
  // School view: bring the chosen school's row into view (it may be far down the list).
  useEffect(() => {
    focusRowRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [focusSchoolId]);

  const focusIndex = focusSchoolId ? schools.findIndex((s) => s.id === focusSchoolId) : -1;
  // Keep the chosen school visible in School view even past the first 8.
  const rows = expanded || focusIndex >= FIRST_ROWS ? schools : schools.slice(0, FIRST_ROWS);
  const focusReads = (columnId: string) => {
    if (!focusSchoolId) return true;
    const k = grid.cells[focusSchoolId]?.[columnId]?.kind;
    return k === 'story' || k === 'short';
  };
  const open = openItems(grid);
  const menuSchool = menu && schools.find((s) => s.id === menu.schoolId);
  const menuColumn = menu && grid.columns.find((c) => c.id === menu.columnId);
  const menuCell = menu && grid.cells[menu.schoolId]?.[menu.columnId];
  // Stories the menu's school hears in its other columns (main essay included).
  const heardIds = new Set<string>();
  if (menu)
    for (const [columnId, c] of Object.entries(grid.cells[menu.schoolId] ?? {}))
      if (columnId !== menu.columnId && c.kind === 'story' && c.storyId) heardIds.add(c.storyId);
  const headerColumn = headerMenu && grid.columns.find((c) => c.id === headerMenu.columnId);

  if (schools.length === 0)
    return <p className="text-14 text-muted">Add schools in step 1 to see them here.</p>;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {open.essaysNeedingStory > 0 && (
        <p className="text-14 text-muted-strong">
          Drag a story onto a column, or click a cell to change one school.
        </p>
      )}
      <div className="overflow-x-auto pb-2">
        {/* Fills the page width; columns share it equally down to MIN_COL, then it scrolls. */}
        <table
          className="w-full table-fixed border-separate border-spacing-0"
          style={{ minWidth: SCHOOL_COL + grid.columns.length * MIN_COL }}
        >
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-paper" style={{ width: SCHOOL_COL }}>
                <span className="sr-only">School</span>
              </th>
              {grid.columns.map((c) => (
                <ColumnHeader
                  key={c.id}
                  column={c}
                  story={c.storyId ? storyById.get(c.storyId) : undefined}
                  usedStories={c.usedStoryIds
                    .map((id) => storyById.get(id))
                    .filter((x): x is Story => !!x)}
                  dropping={dropColumnId === c.id}
                  faded={!focusReads(c.id)}
                  onMenu={(anchor) => setHeaderMenu({ anchor, columnId: c.id })}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const repeat = grid.repeatSchoolIds.has(s.id);
              const faded = !!focusSchoolId && focusSchoolId !== s.id;
              const focused = focusSchoolId === s.id;
              return (
                <tr
                  key={s.id}
                  ref={focused ? focusRowRef : undefined}
                  className={cn(
                    'group/row transition-opacity [&>*]:transition-colors hover:[&>*]:bg-subtle/60',
                    faded && 'opacity-35',
                    focused &&
                      '[&>*]:bg-white [&>td]:border-y-[1.5px] [&>td]:border-ink [&>td:last-child]:rounded-r-[10px] [&>td:last-child]:border-r-[1.5px] [&>th]:rounded-l-[10px] [&>th]:border-y-[1.5px] [&>th]:border-l-[1.5px] [&>th]:border-ink',
                  )}
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 rounded-l-[10px] bg-paper py-1 pr-2 pl-2.5 text-left font-normal"
                  >
                    <span className="flex items-center gap-2">
                      <Link
                        to={schoolHref(s.id)}
                        className="flex min-w-0 flex-col leading-[1.3] hover:underline"
                      >
                        <span
                          className={cn(
                            'truncate text-13 font-semibold',
                            repeat ? 'text-terracotta' : 'text-ink',
                          )}
                        >
                          {s.shortName}
                        </span>
                        <span className="text-12 text-muted">
                          Due {formatDeadlineDate(s.deadlineAt, timeZone)}
                        </span>
                      </Link>
                      {repeat && (
                        <span
                          className="ml-auto size-3 shrink-0 rounded-full border-2 border-terracotta-fill bg-terracotta"
                          aria-label="hears a story twice"
                          role="img"
                        />
                      )}
                    </span>
                  </th>
                  {grid.columns.map((c) => {
                    const cell = grid.cells[s.id]?.[c.id] ?? { kind: 'none' as const };
                    const storyId = cell.kind === 'story' ? cell.storyId : null;
                    return (
                      <Cell
                        key={c.id}
                        column={c}
                        cell={cell}
                        school={s}
                        story={storyId ? storyById.get(storyId) : undefined}
                        dropping={dropColumnId === c.id && cell.kind === 'story'}
                        onOpen={(anchor) => setMenu({ anchor, schoolId: s.id, columnId: c.id })}
                      />
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-start gap-3 pl-2.5">
        {schools.length > FIRST_ROWS && focusIndex < FIRST_ROWS && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="min-h-hit text-13 font-semibold text-muted-strong hover:text-ink hover:underline"
          >
            {expanded ? 'Show fewer schools' : `+ ${schools.length - FIRST_ROWS} more schools`}
          </button>
        )}
        <ul className="ml-auto flex flex-col items-end gap-2" aria-live="polite">
          {grid.repeats.slice(0, MAX_NOTES).map((r) => {
            const school = schools.find((x) => x.id === r.schoolId);
            const story = storyById.get(r.storyId);
            return (
              <li
                key={`${r.schoolId}:${r.storyId}`}
                className="rounded-[10px] border border-terracotta bg-terracotta-fill px-3 py-1.5 text-12 font-semibold text-terracotta"
              >
                {school?.shortName} hears {story ? `“${story.title}”` : 'one story'} twice
              </li>
            );
          })}
          {grid.repeats.length > MAX_NOTES && (
            <li className="text-12 font-semibold text-terracotta">
              and {grid.repeats.length - MAX_NOTES} more
            </li>
          )}
        </ul>
      </div>

      {menu && menuSchool && menuColumn && menuCell?.kind === 'story' && (
        <CellMenu
          anchor={menu.anchor}
          schoolId={menuSchool.id}
          schoolName={menuSchool.shortName}
          column={menuColumn}
          currentStoryId={menuCell.storyId}
          override={menuCell.override}
          heardIds={heardIds}
          stories={stories}
          onClose={closeMenu}
        />
      )}

      {headerMenu && headerColumn && (
        <AnchoredMenu
          anchor={headerMenu.anchor}
          label={`${headerColumn.name} column options`}
          width={200}
          onClose={closeHeaderMenu}
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={cn(menuItemClass, 'text-terracotta')}
            onClick={() => {
              closeHeaderMenu();
              setColumnStory(headerColumn.id, null);
            }}
          >
            Remove from column
          </button>
        </AnchoredMenu>
      )}
    </div>
  );
}
