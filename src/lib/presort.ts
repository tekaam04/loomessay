// Written with Claude Code
// "Pre-sort for me" (BUILD_GUIDE section 11): a keyword rule, no AI.
// - Word limit 50 or less -> Short answers.
// - Otherwise each group scores one point per keyword found in the prompt.
//   The highest score wins; a tie between two groups sets both ("In 2 groups");
//   no match leaves the prompt in Not grouped.
// Keywords are regex fragments matched from a word start, case-insensitive, so
// "challeng" also finds "challenges" and "challenged". The lists start from the
// guide's keywords and add the wording real prompts use for the same idea.
import type { GroupColorKey } from '@/styles/tokens';

export const SHORT_ANSWER_MAX_WORDS = 50;

export type KeywordGroup = Exclude<GroupColorKey, 'short'>;

/** Keywords that don't depend on the school's name. */
export const KEYWORDS: Record<KeywordGroup, string[]> = {
  why: [
    'this school',
    'our university',
    'what draws you',
    'attract',
    'appeal',
    'attend',
    'good (fit|match)',
    'a good fit',
    'unique qualities',
    'education in the future',
    'non-negotiable',
    'college search',
    'engaged with',
    'opportunities at',
    'programs offered',
    'curriculum',
    'after graduat',
  ],
  community: [
    'community',
    'communities',
    'belong',
    'contribut',
    'place you call home',
    'impact',
    'leadership',
    'opposing view',
    'disagree',
    'did not agree',
    'different viewpoints',
    'dialogue',
    'civic',
    'service',
    'thank',
    'better place',
    'extracurricular',
    'activit',
  ],
  intellectual: [
    'ideas?\\b',
    'topic',
    'curio',
    'intellectual',
    'question you',
    'field of study',
    'area of study',
    'areas of study',
    'academic (subject|areas?)',
    'major',
    'studying',
    'learning',
    'excit',
    'nerdy',
    'reading',
    'assignment',
    'teach a class',
    'passion',
    'inquiry',
    'thought',
    'metaphor',
    'problem',
  ],
  identity: [
    'background',
    'identit',
    'culture',
    'cultural',
    'perspective',
    'where you grew up',
    'growing up',
    'where (you|they) came from',
    'were raised',
    'upbringing',
    'yourself',
    'who you are',
    'difference',
    'diversity',
    'diverse',
    'personal experience',
    'lived experience',
    'talent',
    'creative side',
    'joy',
    'about you',
    'strong candidate',
    'roommate',
    'emphasize',
  ],
  challenge: [
    'challenge',
    'failure',
    'failed',
    'obstacle',
    'setback',
    'adversity',
    'overcome',
    'barrier',
    "didn't expect",
    'difficult',
    'lessons',
  ],
};

export interface PresortInput {
  text: string;
  wordLimit: number;
  /** The school's name, short name and aliases ("University of Pennsylvania", "Penn", "UPenn"). */
  schoolNames: string[];
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const compile = (fragment: string) => new RegExp(`(^|[^a-z])${fragment}`, 'i');
const compiled = Object.fromEntries(
  Object.entries(KEYWORDS).map(([k, list]) => [k, list.map(compile)]),
) as Record<KeywordGroup, RegExp[]>;

/** "why" with the school's name, "at {school}", or "how does {school}". */
function schoolWhyPatterns(names: string[]): RegExp[] {
  const alts = names
    .map((n) => n.trim())
    .filter((n) => n.length > 1)
    .map(escape)
    .join('|');
  if (!alts) return [];
  return [
    new RegExp(`\\bwhy\\b[^.?!]*\\b(${alts})\\b`, 'i'),
    new RegExp(`\\b(${alts})\\b[^.?!]*\\bwhy\\b`, 'i'),
    new RegExp(`\\bat (the )?(${alts})\\b`, 'i'),
    new RegExp(`\\bhow (does|will|would) (the )?(${alts})\\b`, 'i'),
  ];
}

/** Points per group (Short answers never scores; it's decided by word limit). */
export function scorePrompt(p: PresortInput): Record<KeywordGroup, number> {
  const text = p.text.replace(/[’‘]/g, "'");
  const score = {} as Record<KeywordGroup, number>;
  for (const key of Object.keys(compiled) as KeywordGroup[]) {
    score[key] = compiled[key].filter((re) => re.test(text)).length;
  }
  score.why += schoolWhyPatterns(p.schoolNames).filter((re) => re.test(text)).length;
  return score;
}

/**
 * The group(s) the rule picks: [] = no match (stays Not grouped), one key, or
 * two keys for a tie. With three or more tied, the first two in group order.
 */
export function presortPrompt(p: PresortInput): GroupColorKey[] {
  if (p.wordLimit <= SHORT_ANSWER_MAX_WORDS) return ['short'];
  const score = scorePrompt(p);
  const best = Math.max(...Object.values(score));
  if (best === 0) return [];
  return (Object.keys(score) as KeywordGroup[]).filter((k) => score[k] === best).slice(0, 2);
}
