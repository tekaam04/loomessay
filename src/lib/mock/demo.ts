// Written with Claude Code
// The demo student (BUILD_GUIDE section 17): Hiwot Berhe, her stories, her
// prompt map, her Stories by school grid and her essays in different states.
import type {
  EssayDraft,
  EssayGroup,
  Profile,
  PromptPlacement,
  SchoolStoryOverride,
  Story,
} from '@/lib/types';
import { groupColorOrder, groupColors } from '@/styles/tokens';
import { schoolPrompts, schools } from './schools';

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

export const demoSchoolIds = schools.map((s) => s.id);

export const demoStories: Story[] = [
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
  },
  {
    id: 's-notebook',
    title: 'The notebook of questions',
    kind: 'idea',
    pictureKey: 'notebook',
    pictureUrl: null,
    tags: ['Curiosity'],
    body: 'I keep a notebook of questions I cannot answer yet, and I cross one out each time I find the answer in a library book or online lecture.',
  },
  {
    id: 's-chalkboard',
    title: "Teaching my sister's class",
    kind: 'idea',
    pictureKey: 'chalkboard',
    pictureUrl: null,
    tags: ['Leadership', 'Family'],
    body: "When my sister's teacher was out for a month, I taught her class of 40 students math every afternoon, on a chalkboard we painted ourselves.",
  },
  {
    id: 's-pagume',
    title: 'Pagume, the thirteenth month',
    kind: 'idea',
    pictureKey: 'calendar',
    pictureUrl: null,
    tags: ['Culture', 'Creativity'],
    body: 'The Ethiopian calendar has a thirteenth month of five or six days. I wrote a short play about what my family does with that extra time.',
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

/** Essays in different states: complete, drafting with versions, not started. */
export const demoDrafts: EssayDraft[] = [
  {
    id: 'd-community-base',
    groupId: 'g-community',
    versionKey: 'base',
    body: demoStories[0]!.body,
    googleDocUrl: null,
    complete: true,
  },
  {
    id: 'd-community-200',
    groupId: 'g-community',
    versionKey: 'limit:200',
    body: demoStories[0]!.body.split('\n\n').slice(0, 3).join('\n\n'),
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
    id: 'd-intellectual-250',
    groupId: 'g-intellectual',
    versionKey: 'limit:250',
    body: 'My notebook of questions started with one I asked my physics teacher.',
    googleDocUrl: null,
    complete: false,
  },
];
