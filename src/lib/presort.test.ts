// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { schoolPrompts, schools } from './mock/schools';
import { presortPrompt, scorePrompt, type PresortInput } from './presort';

const penn = ['University of Pennsylvania', 'Penn', 'UPenn'];
const input = (text: string, wordLimit = 250, schoolNames = penn): PresortInput => ({
  text,
  wordLimit,
  schoolNames,
});

describe('presortPrompt', () => {
  it('puts 50 words or less in Short answers, whatever the text', () => {
    expect(presortPrompt(input('Tell us about a challenge you faced.', 50))).toEqual(['short']);
    expect(presortPrompt(input('What inspires you?', 35))).toEqual(['short']);
  });

  it('finds Why us? from "why" with the school name, "this school" or "what draws you"', () => {
    expect(presortPrompt(input('Why are you applying to Penn?'))).toEqual(['why']);
    expect(presortPrompt(input('Why this school?'))).toEqual(['why']);
    expect(presortPrompt(input('What draws you to us?'))).toEqual(['why']);
  });

  it('finds each keyword group', () => {
    expect(presortPrompt(input('Where do you belong?'))).toEqual(['community']);
    expect(presortPrompt(input('Describe a field of study you love.'))).toEqual(['intellectual']);
    expect(presortPrompt(input('Tell us where you grew up.'))).toEqual(['identity']);
    expect(presortPrompt(input('Describe a setback.'))).toEqual(['challenge']);
  });

  it('matches word forms from the start of a word, any case', () => {
    expect(presortPrompt(input('CHALLENGES you met'))).toEqual(['challenge']);
    // "idea" must not match inside another word.
    expect(scorePrompt(input('Describe your ideal weekend.')).intellectual).toBe(0);
  });

  it('sets both groups on a tie between two', () => {
    expect(presortPrompt(input('How will you explore community at Penn?'))).toEqual([
      'why',
      'community',
    ]);
  });

  it('leaves a prompt with no keyword in Not grouped', () => {
    expect(presortPrompt(input('What would you fight for?', 100))).toEqual([]);
  });

  it('only counts the school name for Why us? when it is this school', () => {
    const rice = ['Rice University', 'Rice'];
    expect(scorePrompt(input('Why are you applying to Rice?', 150, rice)).why).toBe(1);
    expect(scorePrompt(input('Why are you applying to Rice?', 150, penn)).why).toBe(0);
  });
});

describe('presort on the hand-labeled seed prompts', () => {
  const results = schoolPrompts.map((p) => {
    const s = schools.find((x) => x.id === p.schoolId)!;
    const picked = presortPrompt({
      text: p.text,
      wordLimit: p.wordLimit,
      schoolNames: [s.name, s.shortName, ...s.aliases],
    });
    return { p, picked };
  });

  it('puts at least 80% in the right group (unmatched counts as wrong)', () => {
    const right = results.filter((r) => r.picked.includes(r.p.expectedGroup)).length;
    expect(right / results.length).toBeGreaterThanOrEqual(0.8);
  });

  it('never places a prompt with zero matches', () => {
    for (const r of results) {
      if (r.p.wordLimit <= 50) continue;
      const placed = r.picked.length > 0;
      const matched = Object.values(
        scorePrompt({
          text: r.p.text,
          wordLimit: r.p.wordLimit,
          schoolNames: [schools.find((s) => s.id === r.p.schoolId)!.shortName],
        }),
      ).some((n) => n > 0);
      if (placed) expect(matched).toBe(true);
    }
  });

  it('never picks more than two groups', () => {
    for (const r of results) expect(r.picked.length).toBeLessThanOrEqual(2);
  });
});
