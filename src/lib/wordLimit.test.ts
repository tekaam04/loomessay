// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { wordLimitLabel, wordLimitStatus } from './wordLimit';

describe('wordLimitStatus', () => {
  it('matches the guide example: 170 words', () => {
    expect(wordLimitLabel(wordLimitStatus(170, 200))).toBe('Fits');
    expect(wordLimitLabel(wordLimitStatus(170, 250))).toBe('Room for 80');
    expect(wordLimitLabel(wordLimitStatus(170, 150))).toBe('Cut 20');
  });

  it('handles the edges', () => {
    expect(wordLimitStatus(200, 200).kind).toBe('fits');
    expect(wordLimitStatus(150, 200).kind).toBe('fits'); // exactly 50 under
    expect(wordLimitStatus(149, 200)).toEqual({ kind: 'room', n: 51 });
    expect(wordLimitStatus(201, 200)).toEqual({ kind: 'cut', n: 1 });
    expect(wordLimitStatus(0, 35)).toEqual({ kind: 'fits' });
  });
});
