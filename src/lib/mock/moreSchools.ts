// Written with Claude Code
// Seed schools beyond the demo student's 18 (BUILD_GUIDE section 10 needs 40+),
// so search and paste-a-list have real schools to find. Prompts, word limits and
// regular-decision deadlines follow each school's most recent published
// supplements (2025–26 cycle); recheck them against the 2026–27 cycle.
// Northeastern and Ohio State have no supplements of their own.
// UC campuses use the UC application (Personal Insight Questions: answer 4 of 8).
import type { School, SchoolPrompt } from '@/lib/types';

/** 11:59 pm US Eastern standard time (UTC-5) on the given date, stored as UTC. */
const eastern = (isoDate: string) => new Date(`${isoDate}T23:59:00-05:00`).toISOString();
/** 11:59 pm US Pacific standard time (UTC-8) on the given date, stored as UTC. */
const pacific = (isoDate: string) => new Date(`${isoDate}T23:59:00-08:00`).toISOString();

const s = (
  id: string,
  name: string,
  shortName: string,
  aliases: string[],
  city: string,
  state: string,
  deadlineAt: string,
  application: School['application'] = 'common_app',
): School => ({ id, name, shortName, aliases, city, state, application, deadlineAt });

export const moreSchools: School[] = [
  s(
    'harvard',
    'Harvard University',
    'Harvard',
    ['Harvard College'],
    'Cambridge',
    'MA',
    eastern('2027-01-01'),
  ),
  s('princeton', 'Princeton University', 'Princeton', [], 'Princeton', 'NJ', eastern('2027-01-01')),
  s(
    'georgetown',
    'Georgetown University',
    'Georgetown',
    ['GU'],
    'Washington',
    'DC',
    eastern('2027-01-10'),
    'own',
  ),
  s(
    'uc-berkeley',
    'University of California, Berkeley',
    'UC Berkeley',
    ['Berkeley', 'Cal', 'UCB'],
    'Berkeley',
    'CA',
    pacific('2026-11-30'),
    'own',
  ),
  s(
    'ucla',
    'University of California, Los Angeles',
    'UCLA',
    ['UC Los Angeles'],
    'Los Angeles',
    'CA',
    pacific('2026-11-30'),
    'own',
  ),
  s(
    'usc',
    'University of Southern California',
    'USC',
    ['Southern California', 'SC'],
    'Los Angeles',
    'CA',
    eastern('2027-01-15'),
  ),
  s('nyu', 'New York University', 'NYU', [], 'New York', 'NY', eastern('2027-01-05')),
  s(
    'cmu',
    'Carnegie Mellon University',
    'Carnegie Mellon',
    ['CMU'],
    'Pittsburgh',
    'PA',
    eastern('2027-01-03'),
  ),
  s(
    'uva',
    'University of Virginia',
    'UVA',
    ['Virginia', 'UVa'],
    'Charlottesville',
    'VA',
    eastern('2027-01-05'),
  ),
  s(
    'michigan',
    'University of Michigan',
    'Michigan',
    ['UMich', 'U-M', 'Michigan Ann Arbor'],
    'Ann Arbor',
    'MI',
    eastern('2027-02-01'),
  ),
  s(
    'georgia-tech',
    'Georgia Institute of Technology',
    'Georgia Tech',
    ['GT', 'GaTech'],
    'Atlanta',
    'GA',
    eastern('2027-01-05'),
  ),
  s(
    'washu',
    'Washington University in St. Louis',
    'WashU',
    ['WUSTL', 'Washington University'],
    'St. Louis',
    'MO',
    eastern('2027-01-02'),
  ),
  s(
    'unc',
    'University of North Carolina at Chapel Hill',
    'UNC',
    ['UNC Chapel Hill', 'Carolina'],
    'Chapel Hill',
    'NC',
    eastern('2027-01-15'),
  ),
  s('bu', 'Boston University', 'BU', [], 'Boston', 'MA', eastern('2027-01-04')),
  s(
    'northeastern',
    'Northeastern University',
    'Northeastern',
    ['NEU'],
    'Boston',
    'MA',
    eastern('2027-01-01'),
  ),
  s('tulane', 'Tulane University', 'Tulane', [], 'New Orleans', 'LA', eastern('2027-01-15')),
  s('purdue', 'Purdue University', 'Purdue', [], 'West Lafayette', 'IN', eastern('2027-01-15')),
  s(
    'wisconsin',
    'University of Wisconsin–Madison',
    'UW–Madison',
    ['Wisconsin', 'UW Madison', 'UW-Madison'],
    'Madison',
    'WI',
    eastern('2027-01-15'),
  ),
  s(
    'uiuc',
    'University of Illinois Urbana-Champaign',
    'Illinois',
    ['UIUC', 'University of Illinois'],
    'Champaign',
    'IL',
    eastern('2027-01-05'),
  ),
  s(
    'ohio-state',
    'The Ohio State University',
    'Ohio State',
    ['OSU', 'Ohio State University'],
    'Columbus',
    'OH',
    eastern('2027-02-01'),
  ),
  s(
    'indiana',
    'Indiana University Bloomington',
    'Indiana',
    ['IU', 'Indiana University'],
    'Bloomington',
    'IN',
    eastern('2027-02-01'),
  ),
  s(
    'swarthmore',
    'Swarthmore College',
    'Swarthmore',
    ['Swat'],
    'Swarthmore',
    'PA',
    eastern('2027-01-04'),
  ),
  s('lehigh', 'Lehigh University', 'Lehigh', [], 'Bethlehem', 'PA', eastern('2027-01-01')),
];

type P = Omit<SchoolPrompt, 'id'>;
const p = (
  schoolId: string,
  wordLimit: number,
  expectedGroup: P['expectedGroup'],
  text: string,
): P => ({
  addedBy: null,
  schoolId,
  wordLimit,
  expectedGroup,
  text,
});

const ucPiqs = (schoolId: string): P[] => [
  p(
    schoolId,
    350,
    'community',
    'Describe an example of your leadership experience in which you have positively influenced others, helped resolve disputes or contributed to group efforts over time.',
  ),
  p(
    schoolId,
    350,
    'identity',
    'Every person has a creative side, and it can be expressed in many ways: problem solving, original and innovative thinking, and artistically, to name a few. Describe how you express your creative side.',
  ),
  p(
    schoolId,
    350,
    'identity',
    'What would you say is your greatest talent or skill? How have you developed and demonstrated that talent over time?',
  ),
  p(
    schoolId,
    350,
    'challenge',
    'Describe how you have taken advantage of a significant educational opportunity or worked to overcome an educational barrier you have faced.',
  ),
  p(
    schoolId,
    350,
    'challenge',
    'Describe the most significant challenge you have faced and the steps you have taken to overcome this challenge. How has this challenge affected your academic achievement?',
  ),
  p(
    schoolId,
    350,
    'intellectual',
    'Think about an academic subject that inspires you. Describe how you have furthered this interest inside and/or outside of the classroom.',
  ),
  p(
    schoolId,
    350,
    'community',
    'What have you done to make your school or your community a better place?',
  ),
  p(
    schoolId,
    350,
    'identity',
    'Beyond what has already been shared in your application, what do you believe makes you a strong candidate for admissions to the University of California?',
  ),
];

export const morePrompts: P[] = [
  p(
    'harvard',
    150,
    'identity',
    'Harvard has long recognized the importance of enrolling a diverse student body. How will the life experiences that shape who you are today enable you to contribute to Harvard?',
  ),
  p(
    'harvard',
    150,
    'challenge',
    'Describe a time when you strongly disagreed with someone about an idea or issue. How did you communicate or engage with this person? What did you learn from this experience?',
  ),
  p(
    'harvard',
    150,
    'community',
    'Briefly describe any of your extracurricular activities, employment experience, travel, or family responsibilities that have shaped who you are.',
  ),
  p('harvard', 150, 'why', 'How do you hope to use your Harvard education in the future?'),
  p('harvard', 150, 'short', 'Top 3 things your roommates might like to know about you.'),

  p(
    'princeton',
    250,
    'community',
    'Princeton has a longstanding commitment to understanding our responsibility to society through service and civic engagement. How does your own story intersect with these ideals?',
  ),
  p(
    'princeton',
    250,
    'challenge',
    'Princeton values community and encourages students, faculty, staff and leadership to engage in respectful conversations that can expand their perspectives and challenge their ideas and beliefs. As a prospective member of this community, reflect on how your lived experiences will impact the conversations you will have in the classroom, the dining hall or other parts of campus. What do you hope to learn from your peers?',
  ),
  p(
    'princeton',
    250,
    'why',
    'As a research institution that also prides itself on its liberal arts curriculum, Princeton allows students to explore areas across the humanities and the arts, the natural sciences, and the social sciences. What academic areas most pique your curiosity, and how do the programs offered at Princeton suit your particular interests?',
  ),
  p('princeton', 50, 'short', 'What is a new skill you would like to learn in college?'),
  p('princeton', 50, 'short', 'What brings you joy?'),
  p('princeton', 50, 'short', 'What song represents the soundtrack of your life at this moment?'),

  p(
    'georgetown',
    250,
    'community',
    'Briefly discuss the significance to you of the school or summer activity in which you have been most involved.',
  ),
  p(
    'georgetown',
    500,
    'identity',
    'As Georgetown is a diverse community, the Admissions Committee would like to know more about you in your own words. Please submit a brief essay, either personal or creative, which you feel best describes you.',
  ),
  p(
    'georgetown',
    500,
    'why',
    'What does it mean to you to be educated? How might Georgetown College help you achieve this aim?',
  ),

  ...ucPiqs('uc-berkeley'),
  ...ucPiqs('ucla'),

  p(
    'usc',
    250,
    'why',
    'Describe how you plan to pursue your academic interests and why you want to explore them at USC specifically. Please feel free to address your first- and second-choice major selections.',
  ),
  p('usc', 20, 'short', 'Describe yourself in three words.'),
  p('usc', 20, 'short', 'What is your dream job?'),

  p(
    'nyu',
    250,
    'why',
    'We would like to know more about your interest in NYU. What motivated you to apply to NYU? Why have you applied or expressed interest in a particular campus, school, college, program, and/or area of study? If you have applied to more than one, please tell us why you are interested in each of the campuses, schools, colleges, or programs to which you have applied.',
  ),

  p(
    'cmu',
    300,
    'intellectual',
    "Most students choose their intended major or area of study based on a passion or inspiration that's developed over time – what passion or inspiration led you to choose this area of study?",
  ),
  p(
    'cmu',
    300,
    'intellectual',
    'Many students pursue college for a specific degree, career opportunity or personal goal. Whichever it may be, learning will be critical to achieve your ultimate goal. As you think ahead to the process of learning during your college years, how will you define a successful college experience?',
  ),
  p(
    'cmu',
    300,
    'identity',
    "Consider your application as a whole. What do you personally want to emphasize about your application for the admission committee's consideration? Highlight something that's important to you or something you haven't had a chance to share. Tell us, don't show us (no websites please).",
  ),

  p(
    'uva',
    250,
    'identity',
    'What about your individual background, perspective, or experience will serve as a source of strength for you or those around you at UVA?',
  ),

  p(
    'michigan',
    300,
    'community',
    'Everyone belongs to many different communities and/or groups defined by (among other things) shared geography, religion, ethnicity, income, cuisine, interest, race, ideology, or intellectual heritage. Choose one of the communities to which you belong, and describe that community and your place within it.',
  ),
  p(
    'michigan',
    550,
    'why',
    'Describe the unique qualities that attract you to the specific undergraduate College or School (including preferred admission and dual degree programs) to which you are applying at the University of Michigan. How would that curriculum support your interests?',
  ),

  p(
    'georgia-tech',
    300,
    'why',
    'Why do you want to study your chosen major specifically at Georgia Tech?',
  ),

  p(
    'washu',
    250,
    'intellectual',
    "Please tell us what you are interested in studying at college and why. Undecided about your academic interest(s)? Don't worry—tell us what excites you about the academic division you selected.",
  ),

  p(
    'unc',
    250,
    'community',
    'Discuss one of your personal qualities and share a story, anecdote, or memory of how it helped you make a positive impact on a community. This could be your current community or another community you have engaged.',
  ),
  p(
    'unc',
    250,
    'intellectual',
    "Discuss an academic topic that you're excited to explore and share why.",
  ),

  p('bu', 250, 'why', 'What about being a student at Boston University most excites you?'),

  p(
    'tulane',
    250,
    'why',
    'Describe why you are interested in joining the Tulane community. Consider your experiences, talents, and values to illustrate what you would contribute to the Tulane community if admitted.',
  ),

  p(
    'purdue',
    250,
    'why',
    'How will opportunities at Purdue support your interests, both in and out of the classroom?',
  ),
  p(
    'purdue',
    250,
    'intellectual',
    'Briefly discuss your reasons for pursuing the major you have selected.',
  ),

  p(
    'wisconsin',
    500,
    'why',
    'Tell us why you decided to apply to the University of Wisconsin–Madison. In addition, please include why you are interested in studying the major(s) you have selected. If you selected undecided, please describe your areas of possible academic interest.',
  ),

  p(
    'uiuc',
    300,
    'intellectual',
    'Explain your interest in the major you selected and describe how you have recently explored or developed this interest inside and/or outside the classroom. You may also explain how this major relates to your future goals.',
  ),
  p(
    'uiuc',
    150,
    'intellectual',
    'Explain your interest in your second choice major or your overall academic interests.',
  ),

  p(
    'indiana',
    400,
    'why',
    'Describe your academic and career plans and any special interest (for example, undergraduate research, academic interests, leadership opportunities, etc.) that you are eager to explore and how IU will help you achieve them.',
  ),

  p('swarthmore', 250, 'why', 'Please write about why you are interested in attending Swarthmore.'),

  p(
    'lehigh',
    200,
    'why',
    'How did you first learn about Lehigh University, and what motivated you to apply?',
  ),
];
