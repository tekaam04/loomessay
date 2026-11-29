// Written with Claude Code
// Five sample essays (BUILD_GUIDE section 15). `googleDocs` is the count by
// Google Docs' rules: words split on spaces and on unspaced em/en dashes,
// hyphenated words and contractions count once, numbers count, and a dash or
// "&" standing alone does not. The test allows a difference of one word.
import { describe, expect, it } from 'vitest';
import { cleanPastedText, wordCount } from './wordCount';

const samples: { name: string; googleDocs: number; text: string }[] = [
  {
    name: 'Community essay (Figma draft)',
    googleDocs: 170,
    text: "When the schools in Mekelle closed, my two younger brothers and I turned our kitchen table into a classroom. I was fifteen, and I had never taught anyone anything.\n\nThe first week did not go well. Dawit cried over long division, and Yonas hid his notebook under the bed. So I changed the rules. We practiced math with receipts from our uncle's shop, and we listened to the radio news and argued about it out loud. When the arguing got too loud, our mother made us write our side down first.\n\nSlowly, the table became a small community. Neighbors sent their children. By the third month, seven kids came every morning, and the older ones started helping the younger ones without being asked. Hana, who was nine, began checking everyone's sums before I did.\n\nI learned that a community is not something you join. It is something you build with the people next to you, one patient morning at a time. I want to keep building tables like that one.\n",
  },
  {
    name: 'Main essay opening: times, numbers, spaced em dash, contraction',
    googleDocs: 82,
    text: "At 6:00 every evening my grandfather turned the dial to the BBC, and I sat on the floor with a notebook — writing down every word I did not know. By ninth grade the notebook had 1,400 words in it, and I was the one explaining the news to him.\n\nIt wasn't easy. Some nights the signal faded mid-sentence; some nights the words were too fast. I learned to guess from context, to check my guesses the next day, and to keep going.\n",
  },
  {
    name: 'Unspaced em dash, en dash, hyphenated number word',
    googleDocs: 87,
    text: "My notebook of questions started with one I asked my physics teacher in ninth grade: why does water in a clay pot stay cool? She didn't know – and she said so. That answer, honest and a little embarrassing, is the reason I still keep the notebook.\n\nToday it holds 212 questions. Forty-one of them have answers. The rest are why I want to study engineering—the kind that starts with a well-asked question and ends with a pot, a pump, or a sensor someone can actually use.\n",
  },
  {
    name: 'Spaced hyphen, ampersand, parentheses, ordinal',
    googleDocs: 76,
    text: "Pagume is the thirteenth month: five days (six in a leap year) that don't belong to any other month. In our house it's when we fix things - the roof, the fence, the arguments we let slide all year.\n\nMy mother calls it \"the month for finishing.\" I call it proof that a calendar can make room for what's left over. I'd like to bring that habit to college: leave space for the 13th month, & use it.\n",
  },
  {
    name: 'Extra spaces, blank lines, possessives, year',
    googleDocs: 50,
    text: "   Why Rice?   Because of the Doerr Institute's student-led workshops,\nthe 4-year residential colleges, and a campus where engineers and musicians eat at the same table.\n\n\nI want to build low-cost water sensors — the kind my robotics club tested in 2025 — and Rice's Oshman Engineering Design Kitchen is where I'd start.\n",
  },
];

describe('wordCount', () => {
  it.each(samples)('matches Google Docs within one word: $name', ({ text, googleDocs }) => {
    expect(Math.abs(wordCount(text) - googleDocs)).toBeLessThanOrEqual(1);
  });

  it('gives the exact counts for the samples', () => {
    expect(samples.map((s) => wordCount(s.text))).toEqual(samples.map((s) => s.googleDocs));
  });

  it('follows each rule', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount('   \n\n  ')).toBe(0);
    expect(wordCount('well-known')).toBe(1);
    expect(wordCount("didn't we'd")).toBe(2);
    expect(wordCount('1,400 words at 6:00')).toBe(4);
    expect(wordCount('a — b')).toBe(2);
    expect(wordCount('a – b - c')).toBe(3);
    expect(wordCount('table—and')).toBe(2);
    expect(wordCount('  lots   of\tspace\n\nhere ')).toBe(4);
    expect(wordCount('rock & roll')).toBe(2);
  });
});

describe('cleanPastedText', () => {
  it('keeps paragraphs and normalizes line breaks', () => {
    expect(cleanPastedText('One.\r\n\r\nTwo.\r\n')).toBe('One.\n\nTwo.');
    expect(cleanPastedText('One.\n\n\n\nTwo.')).toBe('One.\n\nTwo.');
  });

  it('turns single line breaks into paragraphs when Docs drops blank lines', () => {
    expect(cleanPastedText('One.\nTwo.\nThree.')).toBe('One.\n\nTwo.\n\nThree.');
  });

  it('strips odd spaces and zero-width characters', () => {
    expect(cleanPastedText('a b​ c  \nd\n\ne')).toBe('a b c\nd\n\ne');
  });
});
