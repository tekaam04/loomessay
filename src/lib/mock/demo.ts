// Written with Claude Code
// The demo student (BUILD_GUIDE section 17): Hiwot Berhe, her stories, her
// prompt map, her Stories by school grid and her essays in different states.
import type {
  MainEssay,
  StudentSchool,
  EssayDraft,
  EssayGroup,
  Profile,
  PromptPlacement,
  SchoolStoryOverride,
  Story,
} from '@/lib/types';
import { groupColorOrder, groupColors } from '@/styles/tokens';
import { schoolPrompts, schools } from './schools';
import { moreSchools } from './moreSchools';

export const demoProfile: Profile = {
  id: 'demo-hiwot',
  firstName: 'Hiwot',
  lastName: 'Berhe',
  email: 'hiwot.demo@example.com',
  city: 'Mekelle',
  country: 'Ethiopia',
  timeZone: 'Africa/Addis_Ababa',
  gradYear: 2027,
  startTerm: 'Fall 2027',
  isInternational: true,
  isFirstGen: true,
  needsAid: true,
  remindDaysBefore: 7,
  emailReminders: true,
  warnOnRepeat: true,
  onboardingDone: true,
  tipsDismissed: [],
};

/** The six groups every student starts with, in order. */
export const demoGroups: EssayGroup[] = groupColorOrder.map((key, position) => ({
  id: `g-${key}`,
  name: groupColors[key].name,
  colorKey: key,
  needsStory: key !== 'short',
  position,
}));

/** The demo student's 18 schools (the other seed schools are only for search). */
const otherSeedSchools = new Set(moreSchools.map((s) => s.id));
export const demoSchoolIds = schools.map((s) => s.id).filter((id) => !otherSeedSchools.has(id));

/** student_schools: all 18 schools; Bates is taken out of the main essay. */
export const demoStudentSchools: StudentSchool[] = demoSchoolIds.map((schoolId) => ({
  schoolId,
  inMainEssay: schoolId !== 'bates',
}));

/** main_essay: Common App prompt 5, told with the radio story. */
export const demoMainEssay: MainEssay = {
  commonAppPrompt: 5,
  wordLimit: 650,
  storyId: 's-radio',
};

export const demoStories: Story[] = [
  {
    id: 's-radio',
    title: 'Learning English from the radio',
    kind: 'essay',
    pictureKey: 'radio',
    pictureUrl: null,
    tags: ['Curiosity', 'Resilience'],
    body: [
      'At 6:00 every evening my grandfather turned the dial to the BBC, and I sat on the floor with a notebook, writing down every word I did not know. By ninth grade the notebook had 1,400 words in it, and I was the one explaining the news to him.',
      'The radio was older than my father. When the signal faded we moved it from the table to the window, and from the window to the roof. I learned that the announcers spoke faster when the news was bad, and that "nevertheless" was the most useful word in the language.',
      'When our school lost its English teacher, I offered to read the news aloud to my class every morning. Some days I mispronounced half the words. Nobody laughed, because by then everyone was listening for the same thing I was: what was happening outside Mekelle, and what it meant for us.',
      'I still keep the notebook. The first page has the word "forecast" written in pencil, misspelled twice. The last page has a list of questions I want to study in university. The radio taught me that understanding is something you can build one word at a time, if you are willing to sit on the floor every evening and listen.',
    ].join('\n\n'),
    idea: '',
  },
  {
    id: 's-water',
    title: 'Carrying water',
    kind: 'essay',
    pictureKey: 'water',
    pictureUrl: null,
    tags: ['Family', 'Resilience'],
    body: [
      'Every morning before school I walked to the well at the edge of our neighborhood with two yellow jerrycans. The walk took twenty minutes each way, and for most of my childhood I counted it as lost time.',
      'When I was fourteen my grandmother started walking with me. She was slower than I was, and at first I was impatient. But she used the walk to tell me how Mekelle had changed since she was a girl: which streets had been fields, which families had moved away, which neighbors had once shared water when the well ran low.',
      'I began writing her stories down in the evenings. By the time she stopped making the walk, I had filled two notebooks. I learned that the walk had never been lost time. It was the one part of the day when someone older than me had time to teach me who we were.',
      'Now I carry the water alone, but I carry the stories too. I want to study history and public health so that the next generation in my city has both: clean water close to home, and someone who remembers how hard it once was to reach.',
    ].join('\n\n'),
    idea: '',
  },
  {
    id: 's-notebook',
    title: 'The notebook of questions',
    kind: 'idea',
    pictureKey: 'shop',
    pictureUrl: null,
    tags: ['Curiosity'],
    body: '',
    idea: 'I keep a notebook of questions I cannot answer yet, and I cross one out each time I find the answer in a library book or online lecture.',
  },
  {
    id: 's-chalkboard',
    title: "Teaching my sister's class",
    kind: 'idea',
    pictureKey: 'teach',
    pictureUrl: null,
    tags: ['Leadership', 'Family'],
    body: '',
    idea: "When my sister's teacher was out for a month, I taught her class of 40 students math every afternoon, on a chalkboard we painted ourselves.",
  },
  {
    id: 's-pagume',
    title: 'Pagume, the thirteenth month',
    kind: 'idea',
    pictureKey: 'pagume',
    pictureUrl: null,
    tags: ['Culture', 'Creativity'],
    body: '',
    idea: 'The Ethiopian calendar has a thirteenth month of five or six days. I wrote a short play about what my family does with that extra time.',
  },
];

/** Every prompt placed in its hand-labeled group (setup finished). */
export const demoPlacements: PromptPlacement[] = schoolPrompts.map((prompt) => ({
  promptId: prompt.id,
  groupId: `g-${prompt.expectedGroup}`,
  secondGroupId: null,
}));

/** group_story: the story used by every school in the group. Why us? has none yet. */
export const demoGroupStory: Record<string, string | null> = {
  'g-why': null,
  'g-community': 's-water',
  'g-intellectual': 's-notebook',
  'g-identity': 's-pagume',
  'g-challenge': 's-chalkboard',
  'g-short': null,
};

/** One school uses its own story: Penn tells the chalkboard story for Community. */
export const demoOverrides: SchoolStoryOverride[] = [
  { groupId: 'g-community', schoolId: 'penn', storyId: 's-chalkboard' },
];

/** Essays in different states: complete, drafting with school versions, not started. */
export const demoDrafts: EssayDraft[] = [
  {
    id: 'd-main',
    groupId: null,
    versionKey: 'main',
    body: demoStories[0]!.body,
    googleDocUrl: null,
    complete: false,
  },
  {
    id: 'd-community-base',
    groupId: 'g-community',
    versionKey: 'base',
    body: demoStories[1]!.body,
    googleDocUrl: null,
    complete: true,
  },
  {
    id: 'd-community-mit',
    groupId: 'g-community',
    versionKey: 'school:mit',
    body: demoStories[1]!.body.split('\n\n').slice(0, 3).join('\n\n'),
    googleDocUrl: null,
    complete: true,
  },
  {
    id: 'd-community-penn',
    groupId: 'g-community',
    versionKey: 'school:penn',
    body: "When my sister's teacher was out for a month, I taught her class of forty students every afternoon. We painted a board with chalkboard paint, and by the end of the month the students were taking turns at it. At Penn I want to find that kind of room: one where everyone gets a turn at the board.",
    googleDocUrl: null,
    complete: true,
  },
  {
    id: 'd-intellectual-base',
    groupId: 'g-intellectual',
    versionKey: 'base',
    body: 'My notebook of questions started with one I asked my physics teacher in ninth grade: why does water in a clay pot stay cool?',
    googleDocUrl: null,
    complete: false,
  },
  {
    id: 'd-intellectual-stanford',
    groupId: 'g-intellectual',
    versionKey: 'school:stanford',
    body: 'My notebook of questions started with one I asked my physics teacher.',
    googleDocUrl: null,
    complete: false,
  },
  {
    id: 'd-intellectual-dartmouth',
    groupId: 'g-intellectual',
    versionKey: 'school:dartmouth',
    body: 'My notebook of questions started with one I asked my physics teacher.',
    googleDocUrl: null,
    complete: false,
  },
];
