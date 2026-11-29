// Written with Claude Code
// A small menu that opens right next to the thing that opened it (the ⋮ Move
// menu, a story card's ⋮ menu, a grid cell's story menu). It flips to the left
// near the right edge, stays inside the window, focuses its first item, moves
// with the arrow keys, and closes on Esc, Tab or a click outside, returning
// focus to the opener.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { menuPosition } from '@/lib/promptGroups';

const ITEMS = '[role^="menuitem"]:not(:disabled)';

/** Class for one row in an AnchoredMenu. */
export const menuItemClass =
  'flex min-h-9 w-full items-center gap-2.5 px-3 text-left text-13 outline-none hover:bg-paper focus-visible:bg-subtle';

export function AnchoredMenu({
  anchor,
  label,
  width = 200,
  onClose,
  children,
}: {
  anchor: HTMLElement;
  label: string;
  width?: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const menu = ref.current?.getBoundingClientRect();
      setPos(
        menuPosition(
          { left: r.left, top: r.top, width: r.width, height: r.height },
          { width, height: menu?.height ?? 300 },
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
  }, [anchor, width]);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>(ITEMS)?.focus();
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', down);
    return () => document.removeEventListener('mousedown', down);
  }, [onClose]);

  const close = () => {
    onClose();
    anchor.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      items[(n + items.length) % items.length]?.focus();
    };
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(items.length - 1);
  };

  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, width }}
      className="fixed z-50 rounded-[10px] border border-border bg-white py-1.5 shadow-[0_8px_16px_rgb(43_36_32/0.14)]"
    >
      {children}
    </div>,
    document.body,
  );
}
