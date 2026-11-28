// Written with Claude Code
// The seven Common App personal essay prompts (BUILD_GUIDE section 10a).
// The Common App has kept these seven since 2023; check them each cycle.
export const COMMON_APP_CYCLE = '2026–27';
export const MAIN_ESSAY_WORD_LIMIT = 650;

export interface CommonAppPrompt {
  number: number;
  /** Short name used in the dropdown: "Prompt 5: {label}". */
  label: string;
  text: string;
}

export const commonAppPrompts: CommonAppPrompt[] = [
  {
    number: 1,
    label: 'Background, identity, interest or talent',
    text: 'Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. If this sounds like you, then please share your story.',
  },
  {
    number: 2,
    label: 'A challenge, setback or failure',
    text: 'The lessons we take from obstacles we encounter can be fundamental to later success. Recount a time when you faced a challenge, setback, or failure. How did it affect you, and what did you learn from the experience?',
  },
  {
    number: 3,
    label: 'Questioning or challenging a belief or idea',
    text: 'Reflect on a time when you questioned or challenged a belief or idea. What prompted your thinking? What was the outcome?',
  },
  {
    number: 4,
    label: 'Something someone did for you that made you thankful',
    text: 'Reflect on something that someone has done for you that has made you happy or thankful in a surprising way. How has this gratitude affected or motivated you?',
  },
  {
    number: 5,
    label: 'An accomplishment or realization that sparked personal growth',
    text: 'Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others.',
  },
  {
    number: 6,
    label: 'A topic or idea that makes you lose track of time',
    text: 'Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you? What or who do you turn to when you want to learn more?',
  },
  {
    number: 7,
    label: 'A topic of your choice',
    text: "Share an essay on any topic of your choice. It can be one you've already written, one that responds to a different prompt, or one of your own design.",
  },
];

export const promptOptionLabel = (p: CommonAppPrompt) => `Prompt ${p.number}: ${p.label}`;
export const commonAppPrompt = (n: number | null) => commonAppPrompts.find((p) => p.number === n);
