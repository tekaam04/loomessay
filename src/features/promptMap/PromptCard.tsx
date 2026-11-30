// Written with Claude Code
// A prompt card on Prompt groups (Figma "Card / ..."): school and word limit,
// two lines of prompt text, and a ⋮ button (top right) that opens the Move menu.
// Draggable with dnd-kit (pointer and keyboard: Space picks up, arrows choose a
// box, Space drops). Enter on a focused card opens the ⋮ menu.
import { forwardRef, type KeyboardEvent, type ReactNode } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { IconMore } from '@/components';
import { cn } from '@/lib/cn';
import { useOpenPromptText } from './promptTextContext';

export interface CardPrompt {
  id: string;
  schoolName: string;
  wordLimit: number;
  text: string;
  inTwo: boolean;
}

const cardDragId = (promptId: string) => `card:${promptId}`;

interface FaceProps {
  prompt: CardPrompt;
  highlighted?: boolean;
  lifted?: boolean;
  menu?: ReactNode;
  /** Clicking the prompt text opens the full prompt (hover shows it too). */
  onOpenText?: (anchor: HTMLElement) => void;
  className?: string;
}

/** The card's look, shared by the real card and the drag overlay. */
export const PromptCardFace = forwardRef<
  HTMLDivElement,
  FaceProps & React.HTMLAttributes<HTMLDivElement>
>(function PromptCardFace(
  { prompt, highlighted, lifted, menu, onOpenText, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      className={cn(
        'relative flex w-full flex-col gap-0.5 rounded-lg border bg-white py-2 pr-9 pl-2.5 text-left',
        prompt.inTwo ? 'border-2 border-marigold' : 'border-border',
        lifted && '-rotate-2 border-teal shadow-[0_8px_16px_rgb(43_36_32/0.18)]',
        highlighted && 'ring-2 ring-teal ring-offset-2',
        className,
      )}
    >
      {prompt.inTwo && (
        <span className="absolute -top-2.5 left-2 rounded-[10px] bg-marigold px-2 text-12 font-semibold text-ink">
          In 2 groups
        </span>
      )}
      <span className="text-12 font-semibold text-muted">
        {prompt.schoolName}, {prompt.wordLimit} words
      </span>
      {onOpenText ? (
        <button
          type="button"
          title={prompt.text}
          aria-label={`Show the full ${prompt.schoolName} prompt`}
          onClick={(e) => {
            e.stopPropagation();
            onOpenText(e.currentTarget);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          className="line-clamp-2 cursor-pointer rounded-sm text-left text-13 text-ink hover:underline hover:decoration-edge"
        >
          {prompt.text}
        </button>
      ) : (
        <span title={prompt.text} className="line-clamp-2 text-13 text-ink">
          {prompt.text}
        </span>
      )}
      {menu}
    </div>
  );
});

export function PromptCard({
  prompt,
  highlighted,
  onOpenMenu,
  onClick,
  label,
  className,
}: {
  prompt: CardPrompt;
  highlighted?: boolean;
  /** Opens the ⋮ menu next to this card. */
  onOpenMenu: (anchor: HTMLElement, promptId: string) => void;
  /** Click on the card itself (a stack's top card expands the stack). */
  onClick?: () => void;
  /** Extra screen-reader text, e.g. "7 prompts in this group". */
  label?: string;
  className?: string;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: cardDragId(prompt.id),
    data: { promptId: prompt.id },
  });

  const openText = useOpenPromptText();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !isDragging) {
      e.preventDefault();
      onOpenMenu(e.currentTarget, prompt.id);
      return;
    }
    listeners?.onKeyDown?.(e);
  };

  return (
    <PromptCardFace
      ref={setNodeRef}
      prompt={prompt}
      highlighted={highlighted}
      onOpenText={openText ? (anchor) => openText(anchor, prompt.id) : undefined}
      data-prompt-id={prompt.id}
      {...attributes}
      {...listeners}
      onKeyDown={onKeyDown}
      onClick={onClick}
      aria-roledescription="prompt card"
      aria-label={`${prompt.schoolName}, ${prompt.wordLimit} words: ${prompt.text}${
        prompt.inTwo ? ' (in 2 groups)' : ''
      }${label ? `. ${label}` : ''}`}
      className={cn(
        'cursor-grab touch-none hover:bg-paper active:cursor-grabbing',
        isDragging && 'opacity-40',
        className,
      )}
      menu={
        <button
          type="button"
          aria-label={`Move ${prompt.schoolName} prompt`}
          aria-haspopup="menu"
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenMenu(e.currentTarget.closest('[data-prompt-id]') as HTMLElement, prompt.id);
          }}
          className="absolute top-0 right-0 flex size-hit items-start justify-end rounded-lg p-1.5 text-muted-strong hover:text-ink"
        >
          <span className="flex size-6 items-center justify-center rounded-md hover:bg-subtle">
            <IconMore size={16} />
          </span>
        </button>
      }
    />
  );
}
