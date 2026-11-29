// Written with Claude Code
// Local mock of the `schools` and `school_prompts` seed tables for the demo
// student's 18 schools (MIT uses its own application; Bates has no
// supplements of its own). Prompts, word limits and regular-decision deadlines
// were checked against each school's admissions site for the 2026–27 cycle on
// 2026-11-29 (sourceUrls). Seeded: every required prompt, every option of a
// required "choose one" set, and optional prompts the seed already had.
import type { School, SchoolPrompt } from '@/lib/types';
import { morePrompts, moreSchools, moreSourceUrls } from './moreSchools';
import { p, toSchoolPrompts, type RawPrompt } from './promptSeed';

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
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-05'),
  },
  {
    id: 'duke',
    name: 'Duke University',
    shortName: 'Duke',
    aliases: [],
    city: 'Durham',
    state: 'NC',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'brown',
    name: 'Brown University',
    shortName: 'Brown',
    aliases: [],
    city: 'Providence',
    state: 'RI',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-05'),
  },
  {
    id: 'rice',
    name: 'Rice University',
    shortName: 'Rice',
    aliases: [],
    city: 'Houston',
    state: 'TX',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'northwestern',
    name: 'Northwestern University',
    shortName: 'Northwestern',
    aliases: ['NU'],
    city: 'Evanston',
    state: 'IL',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'columbia',
    name: 'Columbia University',
    shortName: 'Columbia',
    aliases: ['Columbia College'],
    city: 'New York',
    state: 'NY',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'cornell',
    name: 'Cornell University',
    shortName: 'Cornell',
    aliases: [],
    city: 'Ithaca',
    state: 'NY',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'yale',
    name: 'Yale University',
    shortName: 'Yale',
    aliases: [],
    city: 'New Haven',
    state: 'CT',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'stanford',
    name: 'Stanford University',
    shortName: 'Stanford',
    aliases: [],
    city: 'Stanford',
    state: 'CA',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-05'),
  },
  {
    id: 'dartmouth',
    name: 'Dartmouth College',
    shortName: 'Dartmouth',
    aliases: [],
    city: 'Hanover',
    state: 'NH',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'vanderbilt',
    name: 'Vanderbilt University',
    shortName: 'Vanderbilt',
    aliases: ['Vandy'],
    city: 'Nashville',
    state: 'TN',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'jhu',
    name: 'Johns Hopkins University',
    shortName: 'Johns Hopkins',
    aliases: ['JHU', 'Hopkins'],
    city: 'Baltimore',
    state: 'MD',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-02'),
  },
  {
    id: 'mit',
    name: 'Massachusetts Institute of Technology',
    shortName: 'MIT',
    aliases: ['Massachusetts Institute of Technology'],
    city: 'Cambridge',
    state: 'MA',
    application: 'own',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'tufts',
    name: 'Tufts University',
    shortName: 'Tufts',
    aliases: [],
    city: 'Medford',
    state: 'MA',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'uchicago',
    name: 'University of Chicago',
    shortName: 'UChicago',
    aliases: ['Chicago', 'U of C'],
    city: 'Chicago',
    state: 'IL',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  {
    id: 'emory',
    name: 'Emory University',
    shortName: 'Emory',
    aliases: [],
    city: 'Atlanta',
    state: 'GA',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-01'),
  },
  {
    id: 'bates',
    name: 'Bates College',
    shortName: 'Bates',
    aliases: [],
    city: 'Lewiston',
    state: 'ME',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-15'),
  },
  {
    id: 'notre-dame',
    name: 'University of Notre Dame',
    shortName: 'Notre Dame',
    aliases: ['ND'],
    city: 'Notre Dame',
    state: 'IN',
    application: 'common_app',
    deadlineAt: eastern1159pm('2027-01-04'),
  },
  ...moreSchools,
];

/** The official page each school's prompts were checked against. */
const sourceUrls: Record<string, string> = {
  penn: 'https://admissions.upenn.edu/how-to-apply/preparing-your-application/writing',
  duke: 'https://admissions.duke.edu/apply/',
  brown: 'https://admission.brown.edu/apply/how-apply',
  rice: 'https://admission.rice.edu/apply/first-year-domestic-applicants',
  northwestern: 'https://admissions.northwestern.edu/apply/requirements.html',
  columbia: 'https://undergrad.admissions.columbia.edu/apply/process/columbia-questions',
  cornell: 'https://admissions.cornell.edu/first-year-arts-sciences-applicants',
  yale: 'https://admissions.yale.edu/essay-topics',
  stanford: 'https://admission.stanford.edu/apply/first-year/apply.html',
  dartmouth: 'https://admissions.dartmouth.edu/glossary-term/writing-supplement',
  vanderbilt: 'https://admissions.vanderbilt.edu/apply/personal-essay-and-short-answer-prompts/',
  jhu: 'https://apply.jhu.edu/hopkins-insider/advice-for-crafting-your-supplemental-essay/',
  mit: 'https://mitadmissions.org/apply/firstyear/essays-activities-academics/',
  tufts: 'https://admissions.tufts.edu/apply/short-answer-questions/',
  uchicago: 'https://collegeadmissions.uchicago.edu/apply/essay/',
  emory: 'https://apply.emory.edu/apply/first-year',
  bates: 'https://www.bates.edu/admission/apply/',
  'notre-dame': 'https://admissions.nd.edu/apply/how-to-apply/',
  ...moreSourceUrls,
};

// Ids: a removed prompt's number is never reused (see promptSeed.ts).
const raw: RawPrompt[] = [
  p(
    'penn-1',
    200,
    'community',
    'Write a short thank-you note to someone you have not yet thanked and would like to acknowledge. (We encourage you to share this note with that person, if possible, and reflect on the experience!)',
  ),
  p(
    'penn-2',
    200,
    'community',
    'How will you explore community at Penn? Consider how Penn will help shape your perspective, and how your experiences and perspective will help shape Penn.',
  ),
  // School-specific prompt: the College of Arts and Sciences version.
  p(
    'penn-3',
    200,
    'intellectual',
    "The College of Arts and Sciences is designed to foster discovery and connection. Describe something you are curious about—something you'd like to learn more about or find a new approach to—and how you might pursue that curiosity in the College.",
  ),

  p(
    'duke-1',
    250,
    'why',
    'What is your impression of Duke as a university and community, and why do you believe it is a good match for your goals, values, and interests? If there is something specific that attracts you to our academic offerings in Trinity College of Arts and Sciences or the Pratt School of Engineering, or to our co-curricular opportunities, feel free to include that, too.',
  ),
  // Optional (one of three).
  p(
    'duke-2',
    250,
    'identity',
    "We believe a wide range of viewpoints and experiences is essential to maintaining Duke's vibrant living and learning community. Please share anything in this context that might help us better understand you and your potential contributions to Duke.",
  ),
  p(
    'duke-3',
    250,
    'community',
    "We all belong to communities defined by place, faith, family, culture, interests or shared experience. Tell us about a community that has shaped who you are, any way it has set you apart, and what you've learned from being part of it that you hope to bring to Duke.",
  ),

  p(
    'brown-1',
    250,
    'why',
    '"There is something distinctive about Brown students. It is a blend of intellectual curiosity, creativity, and humility. A commitment to collaboration. An openness to new ideas and perspectives. A desire to make the world better. And it is resilience: the ability to recover and thrive after experiencing difficulties." From President Christina Paxson\'s 2025 Convocation Address. How will you use these characteristics or others to shape your approach to the Open Curriculum?',
  ),
  p(
    'brown-2',
    250,
    'identity',
    'Students entering Brown often find that making their home on College Hill naturally invites reflection on where they came from. Share how an aspect of your growing up has inspired or challenged you, and what unique contributions this might allow you to make to the Brown community.',
  ),
  p(
    'brown-3',
    150,
    'identity',
    'Brown students care deeply about their work and the world around them. Students find contentment, satisfaction, and meaning in daily interactions and major discoveries. Whether big or small, mundane or spectacular, tell us about something that brings you joy.',
  ),
  p(
    'brown-4',
    150,
    'intellectual',
    'If you could teach a class on any one thing, whether academic or otherwise, what would it be?',
  ),

  p(
    'rice-1',
    150,
    'intellectual',
    'Please explain what draws you to the academic areas you selected above and how you hope to explore them at Rice University.',
  ),
  p(
    'rice-2',
    150,
    'why',
    'Based upon your exploration of Rice University, what elements of the Rice experience appeal to you?',
  ),
  // Choose one of rice-3 / rice-4.
  p(
    'rice-3',
    500,
    'identity',
    'Rice is strengthened by its diverse community of learning and discovery that produces leaders and change agents across the spectrum of human endeavor. What perspectives shaped by your background, experiences, upbringing, and/or cultural identity inspire you to join our community of change agents at Rice?',
  ),
  p(
    'rice-4',
    500,
    'community',
    'The Residential College System is at the heart of Rice student life and is heavily influenced by the particular cultural traditions and unique life experiences each student brings. What life experiences and/or unique perspectives are you looking forward to sharing with fellow Owls in the residential college system?',
  ),

  p(
    'northwestern-1',
    300,
    'identity',
    "We want to be sure we're considering your application in the context of your personal experiences: What aspects of your background (your identity, your school setting, your community, your household, etc.) have most shaped how you see yourself engaging in Northwestern's community, be it academically, extracurricularly, culturally, politically, socially, or otherwise?",
  ),

  p(
    'columbia-1',
    150,
    'challenge',
    'In college/university, students are often challenged in ways that they could not anticipate. Please describe a situation in which you have navigated through adversity and discuss how you changed as a result.',
  ),
  p(
    'columbia-2',
    150,
    'why',
    'Why are you interested in attending Columbia University? We encourage you to consider the aspect(s) that you find unique and compelling about Columbia.',
  ),
  p(
    'columbia-4',
    100,
    'short',
    'List the titles of texts, resources and outlets that have contributed to your intellectual development outside of academic courses, including but not limited to books, journals, websites, podcasts, essays, plays, presentations, videos, museums and other content that you enjoy.',
  ),
  p(
    'columbia-5',
    150,
    'identity',
    "Tell us about an aspect of your life so far or your lived experience that is important to you, and describe how it has shaped the way you would learn from and contribute to Columbia's multidimensional and collaborative environment.",
  ),
  p(
    'columbia-6',
    150,
    'community',
    'At Columbia, students representing a wide range of perspectives are invited to live and learn together. In such a community, questions and debates naturally arise. Please describe a time when you did not agree with someone and discuss how you engaged with them and what you took away from the interaction.',
  ),
  p(
    'columbia-7',
    150,
    'intellectual',
    'What attracts you to your preferred areas of study at Columbia College or Columbia Engineering?',
  ),

  // College of Arts and Sciences.
  p(
    'cornell-1',
    650,
    'intellectual',
    'At the College of Arts and Sciences, your education is yours to shape. Describe an intellectual passion, question, or idea that has captured your attention—whether it emerges from your studies or extends beyond your coursework. What specific aspects of our liberal arts curriculum would you draw on to explore and connect your varied interests?',
  ),

  p(
    'yale-2',
    200,
    'intellectual',
    'Tell us about a topic or idea that excites you and is related to one or more academic areas you selected above. Why are you drawn to it?',
  ),
  p(
    'yale-4',
    35,
    'short',
    'If you could teach any college course, write a book, or create an original piece of art of any kind, what would it be?',
  ),
  p(
    'yale-5',
    35,
    'short',
    'What is one aspect of yourself that you hope to grow or develop during college?',
  ),
  p(
    'yale-6',
    35,
    'short',
    'What is something about you that is not included anywhere else in your application?',
  ),
  // Yale essay: choose one of yale-7 / yale-8 / yale-9.
  p(
    'yale-7',
    400,
    'community',
    'Reflect on a time you discussed an issue important to you with someone holding an opposing view. Why did you find the experience meaningful?',
  ),
  p(
    'yale-8',
    400,
    'community',
    'Reflect on your membership in a community to which you feel connected. Why is this community meaningful to you? You may define community however you like.',
  ),
  p(
    'yale-9',
    400,
    'identity',
    'Reflect on an element of your personal experience that you feel will enrich your college. How has it shaped you?',
  ),

  p('stanford-1', 50, 'short', 'What is the most significant challenge that society faces today?'),
  p(
    'stanford-2',
    250,
    'intellectual',
    'The Stanford community is deeply curious and driven to learn in and out of the classroom. Reflect on an idea or experience that makes you genuinely excited about learning.',
  ),
  p('stanford-3', 50, 'short', 'How did you spend your last two summers?'),
  p(
    'stanford-4',
    50,
    'short',
    'What historical moment or event do you wish you could have witnessed?',
  ),
  p(
    'stanford-5',
    50,
    'short',
    'Briefly elaborate on one of your extracurricular activities, a job you hold, or responsibilities you have for your family.',
  ),
  p('stanford-6', 50, 'short', 'List five things that are important to you.'),
  p(
    'stanford-7',
    250,
    'identity',
    "Virtually all of Stanford's undergraduates live on campus. Write a note to your future roommate that reveals something about you or that will help your roommate—and us—get to know you better.",
  ),
  p(
    'stanford-8',
    250,
    'community',
    'Please describe what aspects of your life experiences, interests, and character would help you make a distinctive contribution as an undergraduate to Stanford University.',
  ),

  p(
    'dartmouth-1',
    100,
    'why',
    "As you seek admission to Dartmouth's Class of 2031, what aspects of the college's academic program, community, and/or campus environment attract your interest? How is Dartmouth a good fit for you?",
  ),
  // Prompt 2: choose one of dartmouth-3 / dartmouth-4.
  p(
    'dartmouth-3',
    250,
    'identity',
    'There is a Quaker saying: Let your life speak. Describe the environment in which you were raised and the impact it has had on the person you are today.',
  ),
  p(
    'dartmouth-4',
    250,
    'identity',
    '"Be yourself," Oscar Wilde advised. "Everyone else is taken." Introduce yourself.',
  ),
  // Prompt 3: choose one of dartmouth-5 to dartmouth-10.
  p('dartmouth-5', 250, 'intellectual', 'What excites you?'),
  p(
    'dartmouth-6',
    250,
    'community',
    'Labor leader and civil rights activist Dolores Huerta recommended a life of purpose. "We must use our lives to make the world a better place to live, not just to acquire things," she said. "That is what we are put on the earth for." In what ways do you hope to make—or are you already making—an impact? Why? How?',
  ),
  p(
    'dartmouth-7',
    250,
    'intellectual',
    'In an Instagram post, best-selling British author Matt Haig cheered the impact of reading. "A good novel is the best invention humans have ever created for imagining other lives," he wrote. How have you experienced such insight from reading? What did you read and how did it alter the way you understand yourself and others?',
  ),
  p(
    'dartmouth-8',
    250,
    'community',
    'The social and family interactions of wild chimpanzees have been the focus of Dame Jane Goodall\'s research for decades. Her understanding of animal behavior prompted the English primatologist to see a lesson for human communities as well: "Change happens by listening and then starting a dialogue with the people who are doing something you don\'t believe is right." Channel Dame Goodall: Tell us about a moment when you engaged in a difficult conversation or encountered someone with an opinion or perspective that was different from your own. How did you find common ground?',
  ),
  p('dartmouth-9', 250, 'intellectual', 'Celebrate your nerdy side.'),
  p(
    'dartmouth-10',
    250,
    'identity',
    '"It\'s not easy being green…" was the frequent refrain of Kermit the Frog. How has difference been a part of your life, and how have you embraced it as part of your identity, outlook, or sense of purpose?',
  ),

  p(
    'vanderbilt-1',
    250,
    'identity',
    'Vanderbilt University\'s motto, Crescere aude, is Latin for "dare to grow." In your response, reflect on how one or more aspects of your identity, culture, or background has played a role in your personal growth, and how it will contribute to our campus community as you dare to grow at Vanderbilt.',
  ),

  p(
    'jhu-1',
    350,
    'community',
    'At Johns Hopkins, community is built through dialogue, collaboration, and a willingness to engage across differences. Whether on campus or in the broader world, community depends on bridge builders who can listen to differing perspectives, challenge their own assumptions, or work together toward shared goals. Drawing on your own experiences, what have you learned about engaging across differences and how has it shaped the way you think about building bridges, enhancing community, and working with others?',
  ),

  p(
    'tufts-1',
    150,
    'why',
    'Please describe how you have learned about and engaged with Tufts during your college search process.',
  ),
  // School of Arts and Sciences.
  p(
    'tufts-3',
    200,
    'intellectual',
    'Tell us about one of your favorite school assignments in the past two years. What was the assignment and why did you enjoy it?',
  ),

  // UChicago sets no word limits; 350 and 650 follow its FAQ's guidance.
  p(
    'uchicago-1',
    350,
    'why',
    'How does the University of Chicago, as you know it now, satisfy your desire for a particular kind of learning, community, and future? Please address with some specificity your own wishes and how they relate to UChicago.',
  ),
  // Extended essay: choose one of uchicago-3 to uchicago-8.
  p('uchicago-3', 650, 'intellectual', 'Food for thought: How do thoughts eat?'),
  p(
    'uchicago-4',
    650,
    'intellectual',
    'The James Webb Space Telescope, launched in 2021, utilized origami-inspired techniques to compactly store and deploy its sunshield in space. Choose an artistic practice and use its principles to propose an elegant solution to a problem.',
  ),
  p(
    'uchicago-5',
    650,
    'intellectual',
    'Sometimes metaphors get mixed up. For one reason or another, one could say, "we\'ll burn that bridge when we get there" or "the world is your china shop". Make up your own mixed metaphor. Explain how it could make sense, be understood, or even applied.',
  ),
  p(
    'uchicago-6',
    650,
    'intellectual',
    'The Olympics have long celebrated the pinnacle of human athletic achievement. But what if they expanded to honor the mundane? Imagine a new Olympic event built around an everyday activity like speed dishwashing or competitive grocery bagging. How is it scored, officiated, and judged? Why is it a worthy addition?',
  ),
  p(
    'uchicago-7',
    650,
    'intellectual',
    'AI: Allen Iverson. NASA, or the North American Saxophone Alliance. Share a potentially confounding, comedic, or captivating example of MIA (Mistaken Identity of Acronym) and tell us its backstory.',
  ),
  p(
    'uchicago-8',
    650,
    'intellectual',
    'In the spirit of adventurous inquiry, choose one of our past prompts (or create a question of your own). Be original, creative, thought provoking. Draw on your best qualities as a writer, thinker, visionary, social critic, sage, citizen of the world, or future citizen of the University of Chicago; take a little risk, and have fun!',
  ),

  // Emory says it asks two short answer questions but does not publish them.
  p(
    'emory-1',
    200,
    'why',
    'What academic areas are you interested in exploring at Emory University and why?',
    { unverified: true },
  ),

  p(
    'mit-1',
    200,
    'intellectual',
    'What field of study appeals to you the most right now? (Note: Applicants select from a drop-down list.) Reflect on what has led you to this interest.',
  ),
  p(
    'mit-4',
    200,
    'challenge',
    "How did you manage a situation or challenge that you didn't expect? What did you learn from it?",
  ),
  p(
    'mit-5',
    200,
    'identity',
    'While some reach their goals following well-trodden paths, others blaze their own trails achieving the unexpected. In what ways have you done something different than what was expected in your educational journey?',
  ),
  p(
    'mit-6',
    200,
    'community',
    'How have your personal and academic experiences influenced the types of problems you would want to tackle with an MIT education and the impact you aim to make on your community?',
  ),
  p('mit-7', 50, 'short', 'What do you do just for fun?'),
  p(
    'mit-8',
    50,
    'short',
    'Who is someone you admire, whether you know them personally or look up to them from afar? Tell us why.',
  ),
  p(
    'mit-9',
    50,
    'short',
    "What's a topic, academic or non-academic, that you could talk about for hours?",
  ),
  p(
    'mit-10',
    50,
    'short',
    'MIT values both "generalists" with varied interests and "specialists" who focus deeply on one or a few passions. Which do you think best describes you, and why?',
  ),

  p(
    'notre-dame-3',
    150,
    'why',
    'Everyone has different priorities when considering their higher education options and building their college or university list. Tell us about your "non-negotiable" factor(s) when searching for your future college home.',
  ),
  // Short answers: choose two of notre-dame-4 to notre-dame-7 (50-100 words each).
  p('notre-dame-4', 100, 'short', 'How does faith influence the decisions you make?'),
  p(
    'notre-dame-5',
    100,
    'short',
    'What is distinctive about your personal experiences and development (eg, family support, culture, disability, personal background, community)? Why are these experiences important to you and how will you enrich the Notre Dame community?',
  ),
  p(
    'notre-dame-6',
    100,
    'short',
    "Notre Dame's undergraduate experience is characterized by a collective sense of care for every person. How do you foster service to others in your community?",
  ),
  p('notre-dame-7', 100, 'short', 'What would you fight for?'),
  ...morePrompts,
];

export const schoolPrompts: SchoolPrompt[] = toSchoolPrompts(raw, sourceUrls);
