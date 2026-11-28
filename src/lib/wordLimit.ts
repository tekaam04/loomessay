// Written with Claude Code
// Word limit chip state (BUILD_GUIDE section 15).
// Fits: up to the limit and within 50 words under it.
// Room for N: more than 50 words under the limit (a warning, not an error).
// Cut N: over the limit.
export type WordLimitStatus =
  { kind: 'fits' } | { kind: 'room'; n: number } | { kind: 'cut'; n: number };

export const ROOM_THRESHOLD = 50;

export function wordLimitStatus(count: number, limit: number): WordLimitStatus {
  if (count > limit) return { kind: 'cut', n: count - limit };
  if (limit - count > ROOM_THRESHOLD) return { kind: 'room', n: limit - count };
  return { kind: 'fits' };
}

export function wordLimitLabel(status: WordLimitStatus): string {
  switch (status.kind) {
    case 'fits':
      return 'Fits';
    case 'room':
      return `Room for ${status.n}`;
    case 'cut':
      return `Cut ${status.n}`;
  }
}
