// Written with Claude Code
// The full prompt in a small popover (BUILD_GUIDE section 11): school, word
// limit and the whole prompt text, opened by clicking a card's text or a By
// school chip. Esc or a click outside closes it and focus returns to what
// opened it. Placed beside the anchor, flipped left near the right edge.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { menuPosition } from '@/lib/promptGroups';
import { PromptTextContext } from './promptTextContext';

const WIDTH = 320;

export interface PopoverPrompt {
  schoolName: string;
  wordLimit: number;
  text: string;
}

export function PromptPopover({
  anchor,
  prompt,
  action,
  onClose,
}: {
  anchor: HTMLElement;
  prompt: PopoverPrompt;
  /** An extra button, e.g. "Show in By essay". */
  action?: { label: string; onClick: () => void };
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const box = ref.current?.getBoundingClientRect();
      setPos(
        menuPosition(
          { left: r.left, top: r.top, width: r.width, height: r.height },
          { width: WIDTH, height: box?.height ?? 200 },
          { width: window.innerWidth, height: window.innerHeight },
        ),
      );
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchor]);

  useEffect(() => {
    ref.current?.focus();
    const close = () => {
      onClose();
      anchor.focus();
    };
    const down = (e: MouseEvent) => {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node) &&
        !anchor.contains(e.target as Node)
      )
        close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('keydown', key);
    };
  }, [anchor, onClose]);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, width: WIDTH }}
      className="fixed z-50 flex flex-col gap-2 rounded-[10px] border border-border bg-white p-4 shadow-[0_8px_16px_rgb(43_36_32/0.14)] outline-none"
    >
      <p id={titleId} className="text-12 font-semibold text-muted">
        {prompt.schoolName}, {prompt.wordLimit} words
      </p>
      <p className="max-h-72 overflow-y-auto text-14 whitespace-pre-line text-ink">{prompt.text}</p>
      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick();
            onClose();
          }}
          className="min-h-9 self-start text-13 font-semibold text-teal hover:underline"
        >
          {action.label}
        </button>
      )}
    </div>,
    document.body,
  );
}

/** Cards inside call useOpenPromptText() to open their full text. */
export function PromptTextProvider({
  prompts,
  children,
}: {
  prompts: Map<string, PopoverPrompt>;
  children: ReactNode;
}) {
  const [open, setOpen] = useState<{ anchor: HTMLElement; promptId: string } | null>(null);
  const prompt = open ? prompts.get(open.promptId) : undefined;
  return (
    <PromptTextContext.Provider value={(anchor, promptId) => setOpen({ anchor, promptId })}>
      {children}
      {open && prompt && (
        <PromptPopover anchor={open.anchor} prompt={prompt} onClose={() => setOpen(null)} />
      )}
    </PromptTextContext.Provider>
  );
}
