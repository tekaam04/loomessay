// Written with Claude Code
// Prompt groups logic (BUILD_GUIDE section 11), kept apart from React so it can
// be unit tested: what a move does to a placement, the bottom bar status, the
// six starting groups, the "In 2 groups" drop test, where the ⋮ menu opens and
// what "Pre-sort for me" changes.
import { groupColors, groupColorOrder, type GroupColorKey } from '@/styles/tokens';
import { presortPrompt, type PresortInput } from './presort';

export interface PlacementLike {
  promptId: string;
  groupId: string | null;
  secondGroupId: string | null;
}

export interface GroupLike {
  id: string;
  name: string;
  colorKey: GroupColorKey;
  position: number;
}

/** Where a card goes: back to Not grouped, into one group, or across two. */
export type MoveTarget =
  | { kind: 'tray' }
  | { kind: 'group'; groupId: string }
  | { kind: 'two'; groupIds: [string, string] };

/** The placement after a move. Moving fully into one box clears the second group. */
export function applyMove<P extends PlacementLike>(pl: P, target: MoveTarget): P {
  switch (target.kind) {
    case 'tray':
      return { ...pl, groupId: null, secondGroupId: null };
    case 'group':
      return { ...pl, groupId: target.groupId, secondGroupId: null };
    case 'two': {
      const [a, b] = target.groupIds;
      return a === b
        ? { ...pl, groupId: a, secondGroupId: null }
        : { ...pl, groupId: a, secondGroupId: b };
    }
  }
}

export const sameSpot = (a: PlacementLike, b: PlacementLike) =>
  a.groupId === b.groupId && a.secondGroupId === b.secondGroupId;

export const isInGroup = (pl: PlacementLike, groupId: string) =>
  pl.groupId === groupId || pl.secondGroupId === groupId;

/** Group ids a card sits in now (0, 1 or 2). */
export const groupsOf = (pl: PlacementLike) =>
  [pl.groupId, pl.secondGroupId].filter((g): g is string => !!g);

export interface PlacementStatus {
  total: number;
  ungrouped: number;
  inTwo: number;
  /** Groups holding at least one prompt: the "6 essays". */
  essays: number;
  /** Every prompt is in exactly one group. */
  ready: boolean;
}

export function placementStatus(placements: PlacementLike[]): PlacementStatus {
  const ungrouped = placements.filter((p) => !p.groupId).length;
  const inTwo = placements.filter((p) => p.groupId && p.secondGroupId).length;
  const used = new Set(placements.flatMap(groupsOf));
  return {
    total: placements.length,
    ungrouped,
    inTwo,
    essays: used.size,
    ready: placements.length > 0 && ungrouped === 0 && inTwo === 0,
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Bottom bar text next to "Continue to stories". */
export function statusText(s: PlacementStatus): string {
  if (s.total === 0) return 'No prompts yet';
  if (s.ungrouped > 0) return `${plural(s.ungrouped, 'prompt', 'prompts')} not grouped`;
  if (s.inTwo > 0) return `${plural(s.inTwo, 'prompt is', 'prompts are')} in 2 groups`;
  return `${plural(s.total, 'prompt', 'prompts')} → ${plural(s.essays, 'essay', 'essays')}`;
}

/** Ends a sentence without doubling a group name's own "?" or "!". */
const sentence = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);

/** "Penn prompt moved to Community." and friends. */
export function moveToast(
  schoolName: string,
  target: MoveTarget,
  groupName: (id: string) => string,
) {
  switch (target.kind) {
    case 'tray':
      return `${schoolName} prompt taken out of its group.`;
    case 'group':
      return sentence(`${schoolName} prompt moved to ${groupName(target.groupId)}`);
    case 'two':
      return sentence(
        `${schoolName} prompt is in ${groupName(target.groupIds[0])} and ${groupName(target.groupIds[1])}`,
      );
  }
}

// ---------- Groups ----------

export interface NewGroup {
  name: string;
  colorKey: GroupColorKey;
  needsStory: boolean;
  position: number;
}

/** The six boxes every student starts with. Short answers doesn't need a story. */
export const defaultGroups = (): NewGroup[] =>
  groupColorOrder.map((key, i) => ({
    name: groupColors[key].name,
    colorKey: key,
    needsStory: key !== 'short',
    position: i,
  }));

/** A custom group's color: cycle through the six by how many groups exist. */
export const nextGroupColor = (groups: { colorKey: GroupColorKey }[]): GroupColorKey =>
  groupColorOrder[groups.length % groupColorOrder.length]!;

export const nextGroupPosition = (groups: { position: number }[]) =>
  groups.reduce((m, g) => Math.max(m, g.position + 1), 0);

/** "New group", "New group 2", ... not clashing with an existing name. */
export function newGroupName(groups: { name: string }[]): string {
  const names = new Set(groups.map((g) => g.name.trim().toLowerCase()));
  if (!names.has('new group')) return 'New group';
  let n = 2;
  while (names.has(`new group ${n}`)) n++;
  return `New group ${n}`;
}

// ---------- Drop geometry ----------

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const overlapArea = (a: Rect, b: Rect) => {
  const w = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
  const h = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
};

/**
 * Boxes a dropped card lands in. Two boxes when the card sits on the border
 * between them, each covering at least `minShare` of the card; otherwise the one
 * it overlaps most, or none.
 */
export function boxesUnderCard(card: Rect, boxes: { id: string; rect: Rect }[], minShare = 0.25) {
  const area = card.width * card.height;
  if (area <= 0) return [];
  const hits = boxes
    .map((b) => ({ id: b.id, share: overlapArea(card, b.rect) / area }))
    .filter((h) => h.share > 0)
    .sort((a, b) => b.share - a.share);
  if (hits.length === 0) return [];
  const [first, second] = hits;
  if (second && first!.share >= minShare && second.share >= minShare) return [first!.id, second.id];
  return [first!.id];
}

// ---------- ⋮ menu ----------

/**
 * Where the ⋮ menu opens: right next to the card, flipped to its left when it
 * would run off the right edge, and kept inside the window vertically.
 */
export function menuPosition(
  card: Rect,
  menu: { width: number; height: number },
  viewport: { width: number; height: number },
  gap = 8,
  margin = 8,
): { left: number; top: number; side: 'right' | 'left' } {
  const fitsRight = card.left + card.width + gap + menu.width <= viewport.width - margin;
  const side = fitsRight ? 'right' : 'left';
  const left =
    side === 'right'
      ? card.left + card.width + gap
      : Math.max(margin, card.left - gap - menu.width);
  const top = Math.min(
    Math.max(margin, card.top),
    Math.max(margin, viewport.height - margin - menu.height),
  );
  return { left, top, side };
}

// ---------- Pre-sort ----------

/**
 * What "Pre-sort for me" changes: every ungrouped prompt the rule matches gets
 * its group(s). Each rule key maps to the first group (by position) with that
 * color, so renamed starting groups still work. Unmatched prompts stay put.
 */
export function presortChanges<P extends PlacementLike>(
  placements: P[],
  groups: GroupLike[],
  promptInfo: (promptId: string) => PresortInput | undefined,
): P[] {
  const byColor = new Map<GroupColorKey, string>();
  for (const g of [...groups].sort((a, b) => a.position - b.position)) {
    if (!byColor.has(g.colorKey)) byColor.set(g.colorKey, g.id);
  }
  const out: P[] = [];
  for (const pl of placements) {
    if (pl.groupId) continue;
    const info = promptInfo(pl.promptId);
    if (!info) continue;
    const ids = presortPrompt(info)
      .map((k) => byColor.get(k))
      .filter((id): id is string => !!id);
    if (ids.length === 0) continue;
    out.push(
      applyMove(
        pl,
        ids.length === 2
          ? { kind: 'two', groupIds: [ids[0]!, ids[1]!] }
          : { kind: 'group', groupId: ids[0]! },
      ),
    );
  }
  return out;
}
