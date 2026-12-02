// Written with Claude Code
// "Pre-sort for me" (BUILD_GUIDE section 11): a keyword rule, no AI, no network.
// - Word limit 50 or less -> Short answers.
// - Instruction text is dropped first: word counts, "(optional)", "please",
//   "we encourage you", "feel free to", "in the space below", "in your essay,".
// - The prompt is split into sentences. A sentence that asks something (ends in
//   "?", or a clause starts with describe/tell/explain/share/reflect/discuss/
//   what/how/why) counts double; the intro around it counts once.
// - Strong keywords score 3 points, weak (broad) ones 1. Each keyword counts once,
//   at the weight of the best sentence it appears in. "why" with the school's
//   name, "at {school}", "{school} experience" and similar are strong Why us? keys.
// - Why us? wins: if a strong Why us? keyword is in a question sentence, the
//   prompt goes to Why us? unless another group scores at least twice as much.
// - Otherwise the highest score wins. Two groups ("In 2 groups") only when the
//   top two are within 1 point and both have a strong keyword. An exact tie
//   with no strong keyword on either side, or no match at all, stays Not grouped.
// Keywords are regex fragments matched from a word start, case-insensitive, so
// "challeng" also finds "challenges" and "challenged". They stay general: never
// a phrase that only fits one school's prompt. Accuracy is checked against the
// hand-labeled src/lib/presort.answers.json in presort.test.ts.
import type { GroupColorKey } from '@/styles/tokens';

export const SHORT_ANSWER_MAX_WORDS = 50;

export type KeywordGroup = Exclude<GroupColorKey, 'short'>;

export const STRONG_POINTS = 3;
export const WEAK_POINTS = 1;
export const QUESTION_WEIGHT = 2;

/** Keywords that don't depend on the school's name, by tier. */
export const KEYWORDS: Record<KeywordGroup, { strong: string[]; weak: string[] }> = {
  why: {
    strong: [
      'this school',
      'our (university|college)\\b',
      'what draws you to (us|our)',
      'attract',
      'good (fit|match)',
      '(college|university) (search|list)',
      'searching for (a|your|the) (future )?college',
      'after graduat',
      'curriculum',
      'opportunities at',
    ],
    weak: [
      'what draws you',
      'appeal',
      'attend',
      'unique qualities',
      'education in the future',
      'non-negotiable',
      'programs offered',
    ],
  },
  community: {
    strong: [
      'communities',
      'a community',
      'your community',
      'belong',
      'membership',
      'civic',
      'leadership',
      'opposing view',
      'disagree',
      'did not agree',
      'different viewpoints?',
      'dialogue',
      'better place',
      'place you call home',
    ],
    weak: ['community', 'contribut', 'impact', 'thank', 'service', 'extracurricular', 'activit'],
  },
  intellectual: {
    strong: [
      'intellectual',
      'curio',
      'field of study',
      'areas? of study',
      'academic (subject|areas?|interests?)',
      'interest(ed)? in studying',
      'inquiry',
      'nerdy',
      'passion',
    ],
    weak: [
      'ideas?\\b',
      'topic',
      'question you',
      'major',
      'studying',
      'learning',
      'excit',
      'reading',
      'assignment',
      'teach a class',
      'thought',
      'metaphor',
      'problem',
      'imagin',
      'class(es)?\\b',
    ],
  },
  identity: {
    strong: [
      'background',
      'identit',
      'culture',
      'cultural',
      'where you grew up',
      'growing up',
      'where (you|they) came from',
      'were raised',
      'upbringing',
      'personal experience',
      'lived experience',
    ],
    weak: [
      'perspective',
      'yourself',
      'who you are',
      'difference',
      'diversity',
      'diverse',
      'talent',
      'creative side',
      'joy',
      'about you\\b',
      'know you\\b',
      'understand you\\b',
      'character\\b',
      'strong candidate',
      'roommate',
      'emphasize',
      'faith',
      'life experience',
    ],
  },
  challenge: {
    strong: [
      'challenge',
      'failure',
      'failed',
      'obstacle',
      'setback',
      'adversity',
      'overcome',
      'barrier',
    ],
    weak: ["didn't expect", 'difficult', 'lessons'],
  },
};

export interface PresortInput {
  text: string;
  wordLimit: number;
  /** The school's name, short name and aliases ("University of Pennsylvania", "Penn", "UPenn"). */
  schoolNames: string[];
}

interface Keyword {
  re: RegExp;
  points: number;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const compile = (fragment: string) => new RegExp(`(^|[^a-z])${fragment}`, 'i');
const compiled = Object.fromEntries(
  Object.entries(KEYWORDS).map(([k, { strong, weak }]) => [
    k,
    [
      ...strong.map((f) => ({ re: compile(f), points: STRONG_POINTS })),
      ...weak.map((f) => ({ re: compile(f), points: WEAK_POINTS })),
    ],
  ]),
) as Record<KeywordGroup, Keyword[]>;

/** Strong Why us? keys built from the school's names. */
function schoolWhyPatterns(names: string[]): Keyword[] {
  const alts = names
    .map((n) => n.trim())
    .filter((n) => n.length > 1)
    .map(escape)
    .join('|');
  if (!alts) return [];
  return [
    new RegExp(`\\bwhy\\b[^.?!]{0,45}\\b(${alts})\\b`, 'i'),
    new RegExp(`\\b(${alts})\\b[^.?!]{0,45}\\bwhy\\b`, 'i'),
    new RegExp(`\\bat (the )?(${alts})\\b`, 'i'),
    new RegExp(`\\bhow (does|will|would|is) (the )?(${alts})\\b`, 'i'),
    new RegExp(`\\b(${alts}) (education|experience)\\b`, 'i'),
  ].map((re) => ({ re, points: STRONG_POINTS }));
}

/** Text that tells the student how to answer rather than what to write about. */
const INSTRUCTIONS: RegExp[] = [
  /\([^)]*\b(optional|words?|note|e\.?g|we encourage)\b[^)]*\)/gi,
  /\boptional\b:?/gi,
  /\b\d+(\s*(-|–|to)\s*\d+)?\s*words?\b/gi,
  /\bwe (would )?encourage you( to)?\b/gi,
  /\bfeel free to\b/gi,
  /\bin the space (below|provided)\b/gi,
  /\bin (your|this|the) (essay|response|answer),?/gi,
  /\bplease\b/gi,
];

const ASKS = /^(briefly )?(describe|tell|explain|share|reflect|discuss|what|how|why)\b/i;

/** The prompt's sentences with their weight: 2 for one that asks something, else 1. */
function sentences(text: string): { text: string; weight: number }[] {
  let t = text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  for (const re of INSTRUCTIONS) t = t.replace(re, ' ');
  return (t.match(/[^.?!]+[.?!]*/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => /[a-z]/i.test(s))
    .map((s) => {
      const asks =
        s.endsWith('?') ||
        s
          .split(/[,:;—–"]/)
          .map((c) => c.trim())
          .some((c) => ASKS.test(c));
      return { text: s, weight: asks ? QUESTION_WEIGHT : 1 };
    });
}

export interface PromptScore {
  score: Record<KeywordGroup, number>;
  /** Groups with at least one strong keyword anywhere in the prompt. */
  strong: Set<KeywordGroup>;
  /** A strong Why us? keyword in a sentence that asks something. */
  whySchool: boolean;
}

function analyze(p: PresortInput): PromptScore {
  const parts = sentences(p.text);
  const score = {} as Record<KeywordGroup, number>;
  const strong = new Set<KeywordGroup>();
  let whySchool = false;
  for (const key of Object.keys(compiled) as KeywordGroup[]) {
    const keys =
      key === 'why' ? [...compiled.why, ...schoolWhyPatterns(p.schoolNames)] : compiled[key];
    score[key] = 0;
    for (const { re, points } of keys) {
      const weight = Math.max(0, ...parts.filter((s) => re.test(s.text)).map((s) => s.weight));
      if (!weight) continue;
      score[key] += points * weight;
      if (points === STRONG_POINTS) {
        strong.add(key);
        if (key === 'why' && weight === QUESTION_WEIGHT) whySchool = true;
      }
    }
  }
  return { score, strong, whySchool };
}

/** Points per group (Short answers never scores; it's decided by word limit). */
export function scorePrompt(p: PresortInput): Record<KeywordGroup, number> {
  return analyze(p).score;
}

/**
 * The group(s) the rule picks: [] = Not grouped, one key, or two keys when the
 * top two are within a point and both have a strong keyword.
 */
export function presortPrompt(p: PresortInput): GroupColorKey[] {
  if (p.wordLimit <= SHORT_ANSWER_MAX_WORDS) return ['short'];
  const { score, strong, whySchool } = analyze(p);
  const ranked = (Object.keys(score) as KeywordGroup[]).sort((a, b) => score[b] - score[a]);
  const [first, second] = ranked as [KeywordGroup, KeywordGroup];
  if (score[first] === 0) return [];

  if (whySchool) {
    const rival = ranked.find((k) => k !== 'why')!;
    if (score[rival] < 2 * score.why) return ['why'];
  }

  const gap = score[first] - score[second];
  if (score[second] > 0 && gap <= 1 && strong.has(first) && strong.has(second)) {
    return [first, second];
  }
  if (gap > 0) return [first];
  // Exact tie, not both strong: the side with a strong keyword, else Not grouped.
  if (strong.has(first) !== strong.has(second)) return [strong.has(first) ? first : second];
  return [];
}
