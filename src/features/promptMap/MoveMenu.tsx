// Written with Claude Code
// The ⋮ Move menu (Figma "Overlay / Move Penn prompt (in 2 groups)"): a thin
// menu right next to the card, over the map. "MOVE TO", every group with its
// color dot and a check on the group(s) the card is in, a divider, "Take out of
// group" and "+ New group". Flips to the card's left near the right edge.
// Esc or a click outside closes it and focus returns to the card; arrow keys
// move through the items.
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { GroupDot, IconCheck } from '@/components';
import { cn } from '@/lib/cn';
import { menuPosition, type MoveTarget } from '@/lib/promptGroups';
import type { EssayGroup } from '@/lib/types';

const MENU_WIDTH = 200;
const ITEMS = '[role^="menuitem"]:not(:disabled)';

export function MoveMenu({
  anchor,
  groups,
  current,
  onMove,
  onNewGroup,
  onClose,
}: {
  anchor: HTMLElement;
  groups: EssayGroup[];
  /** Group ids the card is in now. */
  current: string[];
  onMove: (target: MoveTarget) => void;
  onNewGroup: () => void;
  onClose: () => void;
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
          { width: MENU_WIDTH, height: menu?.height ?? 300 },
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

  // Focus the first item once placed; close on a click outside.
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
  const pick = (fn: () => void) => () => {
    fn();
    onClose();
    anchor.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      close();
    }
  };

  const item =
    'flex min-h-9 w-full items-center gap-2.5 px-3 text-left text-13 outline-none hover:bg-paper focus-visible:bg-subtle';

  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label="Move to"
      onKeyDown={onKeyDown}
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, width: MENU_WIDTH }}
      className="fixed z-50 rounded-[10px] border border-border bg-white py-1.5 shadow-[0_8px_16px_rgb(43_36_32/0.14)]"
    >
      <p className="px-3 pt-1 pb-1.5 text-12 font-semibold tracking-label text-muted">MOVE TO</p>
      {groups.map((g) => {
        const on = current.includes(g.id);
        return (
          <button
            key={g.id}
            type="button"
            role="menuitemcheckbox"
            aria-checked={on}
            tabIndex={-1}
            onClick={pick(() => onMove({ kind: 'group', groupId: g.id }))}
            className={cn(item, 'text-ink')}
          >
            <GroupDot colorKey={g.colorKey} />
            <span className="min-w-0 flex-1 truncate">{g.name}</span>
            {on && <IconCheck size={14} className="text-teal" />}
          </button>
        );
      })}
      <div role="separator" className="my-1 h-px bg-border" />
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        disabled={current.length === 0}
        onClick={pick(() => onMove({ kind: 'tray' }))}
        className={cn(
          item,
          'font-semibold text-teal disabled:cursor-not-allowed disabled:text-muted',
        )}
      >
        Take out of group
      </button>
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        onClick={() => {
          onNewGroup();
          onClose();
        }}
        className={cn(item, 'font-semibold text-teal')}
      >
        + New group
      </button>
    </div>,
    document.body,
  );
}
