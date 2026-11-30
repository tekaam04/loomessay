// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { selectAll } from './studentStore';

describe('selectAll', () => {
  it('pages past the 1,000-row cap until a short page', async () => {
    const rows = Array.from({ length: 2345 }, (_, i) => i);
    const asked: [number, number][] = [];
    const res = await selectAll<number>(async (from, to) => {
      asked.push([from, to]);
      return { data: rows.slice(from, to + 1), error: null };
    });
    expect(res.data).toEqual(rows);
    expect(asked).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
  });

  it('stops at the first error', async () => {
    const res = await selectAll<number>(async () => ({ data: null, error: 'boom' }));
    expect(res.error).toBe('boom');
  });
});
