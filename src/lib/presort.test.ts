// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { schoolPrompts, schools } from './mock/schools';
import answers from './presort.answers.json';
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

  it('sets both groups only when the top two are within a point and both have a strong keyword', () => {
    expect(presortPrompt(input('Describe a setback you faced in a leadership role.'))).toEqual([
      'community',
      'challenge',
    ]);
    // An exact tie on weak keywords alone stays Not grouped.
    expect(presortPrompt(input('What excites you about service?'))).toEqual([]);
  });

  it('puts a Why us? question in Why us? unless another group scores twice as much', () => {
    expect(presortPrompt(input('How will you explore community at Penn?'))).toEqual(['why']);
  });

  it('counts the question double and ignores instruction text', () => {
    // The intro is about community; the question asks about a challenge.
    expect(
      presortPrompt(input('Our community is close-knit. Describe a setback and what you learned.')),
    ).toEqual(['challenge']);
    expect(scorePrompt(input('(Optional, 250 words) Please share a challenge.')).challenge).toBe(6);
  });

  it('leaves a prompt with no keyword in Not grouped', () => {
    expect(presortPrompt(input('What would you fight for?', 100))).toEqual([]);
  });

  it('only counts the school name for Why us? when it is this school', () => {
    const rice = ['Rice University', 'Rice'];
    expect(scorePrompt(input('Why are you applying to Rice?', 150, rice)).why).toBeGreaterThan(0);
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

describe('presort on the answer key (presort.answers.json)', () => {
  // Every seeded prompt over 50 words, labeled by hand with the group(s) a
  // student would expect ([] = fits none). Right = every group picked is in the
  // key; Not grouped is right only for a prompt labeled none.
  // Raise ACCURACY_FLOOR when the rule improves (92/100 → 90%).
  const ACCURACY_FLOOR = 0.9;

  it(`stays at or above ${ACCURACY_FLOOR * 100}%`, () => {
    const wrong: string[] = [];
    for (const a of answers as { id: string; expected: string[] }[]) {
      const p = schoolPrompts.find((x) => x.id === a.id)!;
      const s = schools.find((x) => x.id === p.schoolId)!;
      const picked = presortPrompt({
        text: p.text,
        wordLimit: p.wordLimit,
        schoolNames: [s.name, s.shortName, ...s.aliases],
      });
      const right =
        a.expected.length === 0
          ? picked.length === 0
          : picked.length > 0 && picked.every((g) => a.expected.includes(g));
      if (!right)
        wrong.push(
          `${a.id}: expected ${a.expected.join('+') || 'none'}, got ${picked.join('+') || 'none'}`,
        );
    }
    const accuracy = 1 - wrong.length / answers.length;
    expect(accuracy, wrong.join('\n')).toBeGreaterThanOrEqual(ACCURACY_FLOOR);
  });
});
