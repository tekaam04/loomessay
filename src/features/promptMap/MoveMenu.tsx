// Written with Claude Code
// The ⋮ Move menu (Figma "Overlay / Move Penn prompt (in 2 groups)"): a thin
// menu right next to the card, over the map. "MOVE TO", every group with its
// color dot and a check on the group(s) the card is in, a divider, "Take out of
// group" and "+ New group". Placement, focus and keys come from AnchoredMenu.
import { AnchoredMenu, GroupDot, IconCheck, menuItemClass as item } from '@/components';
import { cn } from '@/lib/cn';
import type { MoveTarget } from '@/lib/promptGroups';
import type { EssayGroup } from '@/lib/types';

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
  const pick = (fn: () => void) => () => {
    fn();
    onClose();
    anchor.focus();
  };

  return (
    <AnchoredMenu anchor={anchor} label="Move to" onClose={onClose}>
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
    </AnchoredMenu>
  );
}
