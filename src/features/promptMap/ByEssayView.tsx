// Written with Claude Code
// Prompt groups, By essay view (BUILD_GUIDE section 11): the Not grouped tray
// and fixed Main essay box on the left, the group boxes on the right.
// Drag and drop with dnd-kit: tray to box, box to box, back to the tray, and
// empty canvas space starts a new group. A card dropped on the border between
// two boxes goes in both ("In 2 groups"). Keyboard: Space picks up, arrows jump
// between boxes, Space drops. The ⋮ menu moves cards the same way.
import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useStudentStore } from '@/app/studentStore';
import type { StepMode } from '@/app/StepBar';
import { cn } from '@/lib/cn';
import { boxesUnderCard, groupsOf, type MoveTarget } from '@/lib/promptGroups';
import { GroupBox } from './GroupBox';
import { MainEssayBox } from './MainEssayBox';
import { MoveMenu } from './MoveMenu';
import { NotGroupedTray, TRAY_ID } from './NotGroupedTray';
import { PromptCardFace, type CardPrompt } from './PromptCard';
import { PromptTextProvider } from './PromptPopover';
import type { PromptGroupsData } from './usePromptGroups';

const CANVAS_ID = 'canvas';

/** Pointer inside a box or the tray wins over the open canvas behind them. */
const collision: CollisionDetection = (args) => {
  const hits = args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);
  const specific = hits.filter((h) => h.id !== CANVAS_ID);
  return specific.length > 0 ? specific : hits;
};

function Canvas({ disabled, children }: { disabled: boolean; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: CANVAS_ID, disabled });
  return (
    <div
      ref={setNodeRef}
      data-testid="group-canvas"
      className={cn(
        'min-h-full rounded-[18px] pb-28 outline-offset-4',
        isOver && 'outline-2 outline-edge outline-dashed',
      )}
    >
      {children}
    </div>
  );
}

export function ByEssayView({
  mode,
  data,
  highlightId,
}: {
  mode: StepMode;
  data: PromptGroupsData;
  highlightId: string | null;
}) {
  const movePrompt = useStudentStore((s) => s.movePrompt);
  const createGroup = useStudentStore((s) => s.createGroup);
  const renameGroup = useStudentStore((s) => s.renameGroup);
  const presortAll = useStudentStore((s) => s.presortAll);
  const { groups, cards, placements } = data;

  const [activeId, setActiveId] = useState<string | null>(null);
  const [keyboardDrag, setKeyboardDrag] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editingGroup, setEditingGroup] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ anchor: HTMLElement; promptId: string } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  );

  const byGroup = useMemo(() => {
    const single = new Map<string, CardPrompt[]>();
    const two = new Map<string, CardPrompt[]>();
    for (const g of groups) {
      single.set(g.id, []);
      two.set(g.id, []);
    }
    for (const pl of placements) {
      const card = cards.get(pl.promptId);
      if (!card) continue;
      if (pl.groupId && pl.secondGroupId) {
        two.get(pl.groupId)?.push(card);
        two.get(pl.secondGroupId)?.push(card);
      } else if (pl.groupId) single.get(pl.groupId)?.push(card);
    }
    return { single, two };
  }, [groups, cards, placements]);

  const tray = useMemo(
    () =>
      placements
        .filter((p) => !p.groupId)
        .map((p) => cards.get(p.promptId)!)
        .filter(Boolean),
    [placements, cards],
  );

  // A highlighted card (from By school) opens its stack and scrolls into view.
  const highlightGroup = useMemo(() => {
    const pl = placements.find((p) => p.promptId === highlightId);
    if (!pl?.groupId || pl.secondGroupId) return null;
    return byGroup.single.get(pl.groupId)?.[0]?.id === highlightId ? null : pl.groupId;
  }, [placements, byGroup, highlightId]);
  useEffect(() => {
    if (!highlightId) return;
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-prompt-id="${highlightId}"]`)
        ?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
    );
  }, [highlightId]);

  const groupName = (id: string) => groups.find((g) => g.id === id)?.name ?? 'a group';
  const cardName = (id: string | number) => {
    const c = cards.get(String(id).replace(/^card:/, ''));
    return c ? `${c.schoolName} prompt` : 'Prompt';
  };
  const placeName = (id: string | number | undefined) => {
    if (!id) return 'nowhere';
    const s = String(id);
    if (s === TRAY_ID) return 'Not grouped';
    if (s === CANVAS_ID) return 'empty space (new group)';
    return groupName(s.replace(/^group:/, ''));
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Picked up ${cardName(active.id)}. Use arrow keys to choose a group.`,
    onDragOver: ({ active, over }) => `${cardName(active.id)} is over ${placeName(over?.id)}.`,
    onDragEnd: ({ active, over }) =>
      over ? `${cardName(active.id)} dropped in ${placeName(over.id)}.` : 'Dropped. Nothing moved.',
    onDragCancel: ({ active }) => `Stopped moving ${cardName(active.id)}. Nothing moved.`,
  };

  const startNewGroup = (promptId?: string) => {
    const id = createGroup();
    if (!id) return;
    if (promptId) movePrompt(promptId, { kind: 'group', groupId: id });
    setEditingGroup(id);
  };

  const onDragStart = (e: DragStartEvent) => {
    setActiveId(e.active.data.current?.promptId as string);
    setKeyboardDrag(e.activatorEvent instanceof KeyboardEvent);
    setMenu(null);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    const promptId = active.data.current?.promptId as string | undefined;
    const wasKeyboard = keyboardDrag;
    setKeyboardDrag(false);
    if (!promptId || !over) return;
    const id = String(over.id);
    if (id === TRAY_ID) return movePrompt(promptId, { kind: 'tray' });
    if (id === CANVAS_ID) return startNewGroup(promptId);
    if (!id.startsWith('group:')) return;
    const groupId = id.slice('group:'.length);
    let target: MoveTarget = { kind: 'group', groupId };
    const rect = active.rect.current.translated;
    if (!wasKeyboard && rect) {
      const boxes = [...document.querySelectorAll<HTMLElement>('[data-group-id]')].map((el) => {
        const r = el.getBoundingClientRect();
        return {
          id: el.dataset.groupId!,
          rect: { left: r.left, top: r.top, width: r.width, height: r.height },
        };
      });
      const hit = boxesUnderCard(
        { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        boxes,
      );
      if (hit.length === 2) {
        // The box under the pointer first.
        const [a, b] = hit[0] === groupId ? hit : [hit[1]!, hit[0]!];
        target = { kind: 'two', groupIds: [a!, b!] };
      }
    }
    movePrompt(promptId, target);
  };

  const openMenu = (anchor: HTMLElement, promptId: string) => setMenu({ anchor, promptId });
  const activeCard = activeId ? cards.get(activeId) : undefined;
  const menuPlacement = menu ? placements.find((p) => p.promptId === menu.promptId) : undefined;

  return (
    <PromptTextProvider prompts={cards}>
      <DndContext
        sensors={sensors}
        collisionDetection={collision}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setActiveId(null);
          setKeyboardDrag(false);
        }}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              'To move a prompt, press Space, use the arrow keys to choose a group, then press Space again. Press Enter for the Move menu.',
          },
        }}
      >
        <div className="grid grid-cols-[236px_minmax(0,1fr)] items-start gap-5">
          <div className="flex flex-col gap-4">
            <NotGroupedTray
              cards={tray}
              highlightId={highlightId}
              onOpenMenu={openMenu}
              onPresort={presortAll}
            />
            <MainEssayBox mode={mode} />
          </div>
          <Canvas disabled={keyboardDrag}>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              {groups.map((g) => (
                <GroupBox
                  key={g.id}
                  group={g}
                  cards={byGroup.single.get(g.id) ?? []}
                  twoCards={byGroup.two.get(g.id) ?? []}
                  count={
                    (byGroup.single.get(g.id)?.length ?? 0) + (byGroup.two.get(g.id)?.length ?? 0)
                  }
                  expanded={expanded.has(g.id) || highlightGroup === g.id}
                  onToggle={() =>
                    setExpanded((s) => {
                      const n = new Set(s);
                      if (n.has(g.id)) n.delete(g.id);
                      else n.add(g.id);
                      return n;
                    })
                  }
                  editing={editingGroup === g.id}
                  onStartEdit={() => setEditingGroup(g.id)}
                  onRename={(name) => {
                    if (name !== null) renameGroup(g.id, name);
                    setEditingGroup(null);
                  }}
                  highlightId={highlightId}
                  onOpenMenu={openMenu}
                />
              ))}
              <button
                type="button"
                onClick={() => startNewGroup()}
                className="flex min-h-64 items-center justify-center rounded-[18px] border-[1.5px] border-dashed border-edge bg-white/50 text-14 font-semibold text-teal hover:bg-white"
              >
                + New group
              </button>
            </div>
          </Canvas>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeCard ? (
            <div className="w-[190px]">
              <PromptCardFace prompt={activeCard} lifted />
            </div>
          ) : null}
        </DragOverlay>

        {menu && menuPlacement && (
          <MoveMenu
            anchor={menu.anchor}
            groups={groups}
            current={groupsOf(menuPlacement)}
            onMove={(target) => movePrompt(menu.promptId, target)}
            onNewGroup={() => startNewGroup(menu.promptId)}
            onClose={() => setMenu(null)}
          />
        )}
      </DndContext>
    </PromptTextProvider>
  );
}
