// Written with Claude Code
// A colored group box (Figma "Group box / ..."): color dot, name and count; an
// empty box says "Drop prompts here". Its cards show as a stack (the top card
// plus a count badge); clicking the stack lists every card in the box. A card
// that is in 2 groups shows in both boxes with a marigold outline and tag.
// The name can be edited inline (a new group starts in edit mode).
import { useEffect, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { GroupDot, groupClasses } from '@/components';
import { cn } from '@/lib/cn';
import type { EssayGroup } from '@/lib/types';
import { PromptCard, type CardPrompt } from './PromptCard';

const groupDropId = (groupId: string) => `group:${groupId}`;

/** Text color per box for "Drop prompts here" (each passes AA on its fill). */
const dropTextClass = 'text-muted-strong';

function GroupName({
  group,
  editing,
  onStartEdit,
  onRename,
}: {
  group: EssayGroup;
  editing: boolean;
  onStartEdit: () => void;
  onRename: (name: string | null) => void;
}) {
  if (editing) return <NameInput initial={group.name} onRename={onRename} />;
  return (
    <button
      type="button"
      onClick={onStartEdit}
      title="Rename group"
      className="-mx-1 min-h-8 min-w-0 truncate rounded-md px-1 text-left text-13 font-semibold text-ink hover:bg-white/60"
    >
      {group.name}
    </button>
  );
}

/** Mounted only while editing, so it always starts from the current name. */
function NameInput({
  initial,
  onRename,
}: {
  initial: string;
  onRename: (name: string | null) => void;
}) {
  const [value, setValue] = useState(initial);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.select(), []);
  return (
    <input
      ref={input}
      aria-label="Group name"
      value={value}
      maxLength={40}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => onRename(value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onRename(value);
        if (e.key === 'Escape') onRename(null);
      }}
      className="h-8 min-w-0 flex-1 rounded-md border-2 border-teal bg-white px-2 text-13 font-semibold text-ink outline-none"
    />
  );
}

export function GroupBox({
  group,
  cards,
  twoCards,
  count,
  expanded,
  onToggle,
  editing,
  onStartEdit,
  onRename,
  highlightId,
  onOpenMenu,
  dropDisabled,
}: {
  group: EssayGroup;
  /** Cards only in this group (the stack). */
  cards: CardPrompt[];
  /** Cards in this group and one other. */
  twoCards: CardPrompt[];
  count: number;
  expanded: boolean;
  onToggle: () => void;
  editing: boolean;
  onStartEdit: () => void;
  onRename: (name: string | null) => void;
  highlightId: string | null;
  onOpenMenu: (anchor: HTMLElement, promptId: string) => void;
  dropDisabled?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: groupDropId(group.id),
    data: { groupId: group.id },
    disabled: dropDisabled,
  });
  const c = groupClasses[group.colorKey];
  const [top, ...rest] = cards;
  const stacked = cards.length > 1;
  const showAll = expanded && stacked;
  const [showTwoState, setShowTwo] = useState(false);
  const showTwo = showTwoState || twoCards.slice(1).some((c) => c.id === highlightId);

  return (
    <section
      ref={setNodeRef}
      aria-label={`${group.name}, ${count} ${count === 1 ? 'prompt' : 'prompts'}`}
      data-group-id={group.id}
      className={cn(
        'flex min-h-64 flex-col rounded-[18px] border-[1.5px] p-3.5 transition-colors',
        c.box,
        isOver && 'border-2 border-dashed',
      )}
    >
      <header className="mb-3 flex items-center gap-1.5">
        <GroupDot colorKey={group.colorKey} />
        <GroupName group={group} editing={editing} onStartEdit={onStartEdit} onRename={onRename} />
        <span className="rounded-[10px] bg-white px-2 text-12 font-semibold text-muted-strong">
          {count}
        </span>
        {stacked && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="ml-auto min-h-8 rounded-md px-1.5 text-12 font-semibold text-teal hover:underline"
          >
            {expanded ? 'Show less' : 'Show all'}
          </button>
        )}
      </header>

      {count === 0 && (
        <p className={cn('my-auto text-center text-13', dropTextClass)}>Drop prompts here</p>
      )}

      {top && !showAll && (
        <div className="relative mt-3 mr-3 mb-3 ml-1">
          {stacked && (
            <>
              <div
                aria-hidden
                className="absolute inset-0 translate-2.5 rounded-lg border border-border bg-white"
              />
              <div
                aria-hidden
                className="absolute inset-0 translate-1.25 rounded-lg border border-border bg-white"
              />
            </>
          )}
          <PromptCard
            prompt={top}
            highlighted={highlightId === top.id}
            onOpenMenu={onOpenMenu}
            onClick={stacked ? onToggle : undefined}
            label={stacked ? `Top of ${cards.length} cards. Click to see them all.` : undefined}
          />
          {stacked && (
            <span
              aria-hidden
              className="absolute -top-2 -right-2 rounded-[11px] bg-ink px-2 py-0.5 text-12 font-semibold text-white"
            >
              {cards.length}
            </span>
          )}
        </div>
      )}

      {showAll && (
        <ul className="flex flex-col gap-2">
          {[top!, ...rest].map((card) => (
            <li key={card.id}>
              <PromptCard
                prompt={card}
                highlighted={highlightId === card.id}
                onOpenMenu={onOpenMenu}
              />
            </li>
          ))}
        </ul>
      )}

      {twoCards.length > 0 && (
        <ul className="mt-3 flex flex-col gap-4 pt-2">
          {(showTwo ? twoCards : twoCards.slice(0, 1)).map((card) => (
            <li key={card.id}>
              <PromptCard
                prompt={card}
                highlighted={highlightId === card.id}
                onOpenMenu={onOpenMenu}
              />
            </li>
          ))}
          {twoCards.length > 1 && (
            <li className="-mt-2">
              <button
                type="button"
                onClick={() => setShowTwo((v) => !v)}
                aria-expanded={showTwo}
                className="min-h-9 text-12 font-semibold text-marigold-text hover:underline"
              >
                {showTwo ? 'Show fewer' : `+ ${twoCards.length - 1} more in 2 groups`}
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
