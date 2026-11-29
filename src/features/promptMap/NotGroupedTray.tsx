// Written with Claude Code
// The Not grouped tray (Figma "Not grouped tray"): a count, the ungrouped cards
// ("+ N more" shows the rest) and "Pre-sort for me". Dropping a card here takes
// it out of its group. Once empty it says "Every prompt has a group."
import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Button } from '@/components';
import { cn } from '@/lib/cn';
import { PromptCard, type CardPrompt } from './PromptCard';

export const TRAY_ID = 'tray';
const SHOWN = 5;

export function NotGroupedTray({
  cards,
  highlightId,
  onOpenMenu,
  onPresort,
}: {
  cards: CardPrompt[];
  highlightId: string | null;
  onOpenMenu: (anchor: HTMLElement, promptId: string) => void;
  onPresort: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: TRAY_ID });
  const [showAll, setShowAll] = useState(false);
  const highlightHidden = cards.slice(SHOWN).some((c) => c.id === highlightId);
  const shown = showAll || highlightHidden ? cards : cards.slice(0, SHOWN);
  const more = cards.length - shown.length;

  return (
    <section
      ref={setNodeRef}
      aria-label={`Not grouped, ${cards.length} ${cards.length === 1 ? 'prompt' : 'prompts'}`}
      className={cn(
        'flex flex-col rounded-[18px] border bg-white/70 p-3.5',
        isOver ? 'border-2 border-dashed border-edge' : 'border-border',
      )}
    >
      <p className="mb-3 flex items-center gap-2 text-13 font-semibold">
        Not grouped
        <span className="rounded-[10px] bg-subtle px-2 text-12 font-semibold text-muted-strong">
          {cards.length}
        </span>
      </p>
      {cards.length === 0 ? (
        <p className="text-13 text-muted">
          Every prompt has a group.
          <br />
          Move anything that looks off.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {shown.map((card) => (
              <li key={card.id}>
                <PromptCard
                  prompt={card}
                  highlighted={highlightId === card.id}
                  onOpenMenu={onOpenMenu}
                />
              </li>
            ))}
          </ul>
          {(more > 0 || (showAll && cards.length > SHOWN)) && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="mt-1 min-h-9 self-start text-12 font-semibold text-muted-strong hover:underline"
            >
              {more > 0 ? `+ ${more} more` : 'Show fewer'}
            </button>
          )}
          <Button variant="secondary" className="mt-4 w-full" onClick={onPresort}>
            Pre-sort for me
          </Button>
        </>
      )}
    </section>
  );
}
