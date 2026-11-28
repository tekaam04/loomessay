// Written with Claude Code
// Local mock of the `schools` and `school_prompts` seed tables for the demo
// student's 18 schools. Prompts are modeled on each school's recent
// supplements; verify wording, limits and dates against the 2026–27 cycle
// before the seed goes live (BUILD_GUIDE section 10 needs 40+ real schools).
import type { School, SchoolPrompt } from '@/lib/types';

/** 11:59 pm US Eastern (EST, UTC-5) on the given date, stored as UTC. */
const eastern1159pm = (isoDate: string): string => {
  const d = new Date(`${isoDate}T23:59:00-05:00`);
  return d.toISOString();
};

export const schools: School[] = [
  {
    id: 'penn',
    name: 'University of Pennsylvania',
    shortName: 'Penn',
    aliases: ['UPenn', 'Pennsylvania'],
    city: 'Philadelphia',
    state: 'PA',
    deadlineAt: eastern1159pm('2027-01-05'),
  },
  {
    id: 'duke',
    name: 'Duke University',
    shortName: 'Duke',
    aliases: [],
    city: 'Durham',
    state: 'NC',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'brown',
    name: 'Brown University',
    shortName: 'Brown',
    aliases: [],
    city: 'Providence',
    state: 'RI',
    deadlineAt: eastern1159pm('2027-01-05'),
  },
  {
    id: 'rice',
    name: 'Rice University',
    shortName: 'Rice',
    aliases: [],
    city: 'Houston',
    state: 'TX',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'northwestern',
    name: 'Northwestern University',
    shortName: 'Northwestern',
    aliases: ['NU'],
    city: 'Evanston',
    state: 'IL',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'columbia',
    name: 'Columbia University',
    shortName: 'Columbia',
    aliases: ['Columbia College'],
    city: 'New York',
    state: 'NY',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'cornell',
    name: 'Cornell University',
    shortName: 'Cornell',
    aliases: [],
    city: 'Ithaca',
    state: 'NY',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'yale',
    name: 'Yale University',
    shortName: 'Yale',
    aliases: [],
    city: 'New Haven',
    state: 'CT',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'stanford',
    name: 'Stanford University',
    shortName: 'Stanford',
    aliases: [],
    city: 'Stanford',
    state: 'CA',
    deadlineAt: eastern1159pm('2027-01-05'),
  },
  {
    id: 'dartmouth',
    name: 'Dartmouth College',
    shortName: 'Dartmouth',
    aliases: [],
    city: 'Hanover',
    state: 'NH',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'vanderbilt',
    name: 'Vanderbilt University',
    shortName: 'Vanderbilt',
    aliases: ['Vandy'],
    city: 'Nashville',
    state: 'TN',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'jhu',
    name: 'Johns Hopkins University',
    shortName: 'Johns Hopkins',
    aliases: ['JHU', 'Hopkins'],
    city: 'Baltimore',
    state: 'MD',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'georgetown',
    name: 'Georgetown University',
    shortName: 'Georgetown',
    aliases: [],
    city: 'Washington',
    state: 'DC',
    deadlineAt: eastern1159pm('2027-01-10'),
  },
  {
    id: 'tufts',
    name: 'Tufts University',
    shortName: 'Tufts',
    aliases: [],
    city: 'Medford',
    state: 'MA',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'uchicago',
    name: 'University of Chicago',
    shortName: 'UChicago',
    aliases: ['Chicago', 'U of C'],
    city: 'Chicago',
    state: 'IL',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'emory',
    name: 'Emory University',
    shortName: 'Emory',
    aliases: [],
    city: 'Atlanta',
    state: 'GA',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'cmu',
    name: 'Carnegie Mellon University',
    shortName: 'Carnegie Mellon',
    aliases: ['CMU'],
    city: 'Pittsburgh',
    state: 'PA',
    deadlineAt: eastern1159pm('2027-01-03'),
  },
  {
    id: 'notre-dame',
    name: 'University of Notre Dame',
    shortName: 'Notre Dame',
    aliases: ['ND'],
    city: 'Notre Dame',
    state: 'IN',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
];

type P = Omit<SchoolPrompt, 'id'>;
const p = (
  schoolId: string,
  wordLimit: number,
  expectedGroup: P['expectedGroup'],
  text: string,
): P => ({
  schoolId,
  wordLimit,
  expectedGroup,
  text,
});

const raw: P[] = [
  p(
    'penn',
    150,
    'community',
    'Write a short thank-you note to someone you have not yet thanked and would like to acknowledge.',
  ),
  p(
    'penn',
    200,
    'community',
    'How will you explore community at Penn? Consider how Penn will help shape your perspective and identity, and how your identity and perspective will help shape Penn.',
  ),
  p(
    'penn',
    200,
    'why',
    'Considering the specific undergraduate school you have selected, describe how you intend to explore your academic and intellectual interests at the University of Pennsylvania.',
  ),
  p(
    'duke',
    250,
    'why',
    "What is your sense of Duke as a university and a community, and why do you consider it a good match for you? If there's something in particular about our offerings that attracts you, feel free to share that as well.",
  ),
  p(
    'duke',
    250,
    'identity',
    'We believe a wide range of viewpoints, beliefs and lived experiences enrich our community. Tell us about an aspect of your identity or background that has shaped how you see the world.',
  ),
  p(
    'brown',
    250,
    'why',
    "Brown's Open Curriculum allows students to explore broadly while also diving deeply into their academic pursuits. Why are you drawn to Brown, and how might you use the Open Curriculum?",
  ),
  p(
    'brown',
    200,
    'identity',
    'Students entering Brown often find that making their home on College Hill invites reflection on where they came from. Share how an aspect of your background has shaped you.',
  ),
  p(
    'brown',
    200,
    'community',
    'Brown students care deeply about their work and the world around them. Tell us about a place you call home and how you contribute to it.',
  ),
  p(
    'rice',
    150,
    'intellectual',
    'Please explain why you wish to study in the academic areas you selected, and what field of study excites you most.',
  ),
  p(
    'rice',
    150,
    'why',
    'Based upon your exploration of Rice University, what elements of the Rice experience appeal to you? Why Rice?',
  ),
  p(
    'rice',
    500,
    'identity',
    'Rice is strengthened by its diverse community of learners. How would the perspectives shaped by your background, upbringing or identity contribute to life at Rice?',
  ),
  p(
    'northwestern',
    300,
    'identity',
    'We want to consider your application in the context of your personal experiences. What aspects of your background or identity have shaped your perspective?',
  ),
  p(
    'northwestern',
    300,
    'why',
    'What draws you to Northwestern, and how do you see yourself taking advantage of what you would find here?',
  ),
  p(
    'columbia',
    150,
    'challenge',
    'Students are often challenged in ways they could not predict. Describe a time you faced a challenge or setback and what you learned from it.',
  ),
  p(
    'columbia',
    150,
    'why',
    'Why are you interested in attending Columbia University? We encourage you to consider the aspects you find unique and compelling about Columbia.',
  ),
  p(
    'columbia',
    50,
    'short',
    'List a few words or phrases that describe your ideal college community.',
  ),
  p(
    'cornell',
    650,
    'intellectual',
    'Cornell\'s founder wrote: "I would found an institution where any person can find instruction in any study." How do your interests connect to the field of study you selected?',
  ),
  p('yale', 125, 'why', 'What is it about Yale that has led you to apply? Why Yale?'),
  p(
    'yale',
    200,
    'intellectual',
    'Tell us about a topic or idea that excites you and is related to one or more academic areas you selected. Why are you drawn to it?',
  ),
  p('yale', 35, 'short', 'What inspires you?'),
  p('stanford', 50, 'short', 'What is the most significant challenge that society faces today?'),
  p(
    'stanford',
    250,
    'intellectual',
    'The Stanford community is deeply curious and driven to learn. Reflect on an idea or experience that makes you genuinely excited about learning.',
  ),
  p(
    'dartmouth',
    100,
    'why',
    "What aspects of the College's academic program, community or campus environment attract your interest? In short, why Dartmouth?",
  ),
  p(
    'dartmouth',
    250,
    'challenge',
    'Tell us about a setback or obstacle you have faced and how it changed the way you act.',
  ),
  p(
    'vanderbilt',
    250,
    'community',
    'Vanderbilt offers a community where students find balance. Tell us how one of your activities has influenced you, and how you would contribute to our community.',
  ),
  p(
    'jhu',
    400,
    'identity',
    'How have your background and experiences shaped your perspective, and how will they help you contribute to the Hopkins community?',
  ),
  p(
    'georgetown',
    250,
    'community',
    'Briefly discuss the significance to you of the school or summer activity in which you have been most involved.',
  ),
  p(
    'georgetown',
    400,
    'identity',
    'Please submit a brief essay, personal or creative, that you feel best describes you, your background and your perspective.',
  ),
  p(
    'tufts',
    150,
    'why',
    'Which aspects of the Tufts curriculum or undergraduate experience prompt your application? In short, "Why Tufts?"',
  ),
  p(
    'tufts',
    250,
    'intellectual',
    "It's cool to love learning. What excites your intellectual curiosity?",
  ),
  p(
    'uchicago',
    350,
    'why',
    'How does the University of Chicago, as you know it now, satisfy your desire for a particular kind of learning, community and future? Why UChicago?',
  ),
  p(
    'uchicago',
    650,
    'intellectual',
    'Pick a question you cannot stop thinking about and explore it. What makes this question worth asking?',
  ),
  p(
    'emory',
    200,
    'why',
    'What academic areas are you interested in exploring at Emory University and why?',
  ),
  p(
    'cmu',
    300,
    'why',
    'As you think ahead to your college years, how will you define a successful college experience, and what draws you to Carnegie Mellon?',
  ),
  p(
    'cmu',
    300,
    'identity',
    'Consider your application as a whole. What do you personally want to emphasize about your background or perspective for the admission committee?',
  ),
  p(
    'notre-dame',
    50,
    'short',
    'What excites you about the University of Notre Dame that makes it stand out from other universities?',
  ),
  p(
    'notre-dame',
    200,
    'community',
    'Tell us about a community you belong to and what you contribute to it.',
  ),
];

const countBySchool = new Map<string, number>();
export const schoolPrompts: SchoolPrompt[] = raw.map((prompt) => {
  const n = (countBySchool.get(prompt.schoolId) ?? 0) + 1;
  countBySchool.set(prompt.schoolId, n);
  return { ...prompt, id: `${prompt.schoolId}-${n}` };
});
