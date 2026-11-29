// Written with Claude Code
// Seed schools beyond the demo student's 18 (BUILD_GUIDE section 10 needs 40+),
// so search and paste-a-list have real schools to find. Prompts, word limits and
// regular-decision deadlines were checked against each school's admissions site
// for the 2026–27 cycle on 2026-11-29 (moreSourceUrls).
// No supplements of their own for Common App applicants: Northeastern, Ohio State,
// Georgia Tech, UNC (removed its short answers for 2026–27), Indiana (its essay is
// only for Apply IU) and NYU (only an optional essay).
// UC campuses use the UC application (Personal Insight Questions: answer 4 of 8).
import type { School } from '@/lib/types';
import { p, type RawPrompt } from './promptSeed';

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
    eastern('2027-01-01'),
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
    eastern('2027-01-10'),
  ),
  s('nyu', 'New York University', 'NYU', [], 'New York', 'NY', eastern('2027-01-05')),
  s(
    'cmu',
    'Carnegie Mellon University',
    'Carnegie Mellon',
    ['CMU'],
    'Pittsburgh',
    'PA',
    eastern('2027-01-04'),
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
    eastern('2027-01-06'),
  ),
  s(
    'washu',
    'Washington University in St. Louis',
    'WashU',
    ['WUSTL', 'Washington University'],
    'St. Louis',
    'MO',
    eastern('2027-01-04'),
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
  s('bu', 'Boston University', 'BU', [], 'Boston', 'MA', eastern('2027-01-05')),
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
    eastern('2027-01-15'),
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

/** The official page each school's prompts (or lack of them) were checked against. */
export const moreSourceUrls: Record<string, string> = {
  harvard: 'https://college.harvard.edu/admissions/apply/application-requirements',
  princeton: 'https://admission.princeton.edu/apply/princeton-specific-questions',
  georgetown:
    'https://uadmissions.georgetown.edu/apply/first-year-applicants/application-requirements-and-forms/',
  'uc-berkeley':
    'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html',
  ucla: 'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html',
  usc: 'https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/',
  nyu: 'https://meet.nyu.edu/advice/application-tips/your-guide-to-the-nyu-supplemental-essay/',
  cmu: 'https://www.cmu.edu/admission/admission/admission-consideration',
  uva: 'https://admission.virginia.edu/admission/deadlines-instructions',
  michigan: 'https://admissions.umich.edu/apply/first-year-applicants/essay-questions',
  'georgia-tech': 'https://admission.gatech.edu/first-year/personal-essays',
  washu: 'https://admissions.washu.edu/how-to-apply/first-year-us-applicants/',
  unc: 'https://admissions.unc.edu/short-essays-removed-from-carolinas-2026-2027-application/',
  bu: 'https://www.bu.edu/admissions/apply/first-year/',
  northeastern:
    'https://admissions.northeastern.edu/academics/specialized-entry-programs/admissions-deadlines-decisions/',
  tulane: 'https://admission.tulane.edu/plan-for-college',
  purdue: 'https://admissions.purdue.edu/become-student/guide/',
  wisconsin: 'https://admissions.wisc.edu/required-materials/',
  uiuc: 'https://www.admissions.illinois.edu/essays/',
  'ohio-state': 'https://undergrad.osu.edu/apply/freshmen-columbus/apply-step-by-step',
  indiana: 'https://bloomington.iu.edu/admissions/apply/application-faqs.html',
  swarthmore: 'https://www.swarthmore.edu/admissions-aid/apply-a-first-year-student',
  lehigh: 'https://www2.lehigh.edu/admissions/admissions-requirements',
};

const ucPiqs = (schoolId: string): RawPrompt[] => [
  p(
    `${schoolId}-1`,
    350,
    'community',
    'Describe an example of your leadership experience in which you have positively influenced others, helped resolve disputes or contributed to group efforts over time.',
  ),
  p(
    `${schoolId}-2`,
    350,
    'identity',
    'Every person has a creative side, and it can be expressed in many ways: problem solving, original and innovative thinking, and artistically, to name a few. Describe how you express your creative side.',
  ),
  p(
    `${schoolId}-3`,
    350,
    'identity',
    'What would you say is your greatest talent or skill? How have you developed and demonstrated that talent over time?',
  ),
  p(
    `${schoolId}-4`,
    350,
    'challenge',
    'Describe how you have taken advantage of a significant educational opportunity or worked to overcome an educational barrier you have faced.',
  ),
  p(
    `${schoolId}-5`,
    350,
    'challenge',
    'Describe the most significant challenge you have faced and the steps you have taken to overcome this challenge. How has this challenge affected your academic achievement?',
  ),
  p(
    `${schoolId}-6`,
    350,
    'intellectual',
    'Think about an academic subject that inspires you. Describe how you have furthered this interest inside and/or outside of the classroom.',
  ),
  p(
    `${schoolId}-7`,
    350,
    'community',
    'What have you done to make your school or your community a better place?',
  ),
  p(
    `${schoolId}-8`,
    350,
    'identity',
    'Beyond what has already been shared in your application, what do you believe makes you a strong candidate for admissions to the University of California?',
  ),
];

// Ids: a removed prompt's number is never reused (see promptSeed.ts).
export const morePrompts: RawPrompt[] = [
  p(
    'harvard-1',
    150,
    'identity',
    'Harvard has long recognized the importance of enrolling a student body with a diversity of perspectives and experiences. How will the life experiences that shaped who you are today enable you to contribute to Harvard?',
  ),
  p(
    'harvard-2',
    150,
    'challenge',
    'Describe a time when you strongly disagreed with someone about an idea or issue. How did you communicate or engage with this person? What did you learn from this experience?',
  ),
  p(
    'harvard-3',
    150,
    'community',
    'Briefly describe any of your extracurricular activities, employment experience, travel, or family responsibilities that have shaped who you are.',
  ),
  p('harvard-4', 150, 'why', 'How do you hope to use your Harvard education in the future?'),
  p('harvard-5', 150, 'short', 'Top 3 things your roommates might like to know about you.'),

  p(
    'princeton-1',
    250,
    'community',
    'Princeton has a longstanding commitment to understanding our responsibility to society through service and civic engagement. How does your own story intersect with these ideals?',
  ),
  // "Your Voice": 400-500 words.
  p(
    'princeton-2',
    500,
    'challenge',
    'Princeton values community and encourages students, faculty, staff and leadership to engage in respectful conversations that can expand their perspectives and challenge their ideas and beliefs. As a prospective member of this community, reflect on how your lived experiences will impact the conversations you will have in the classroom, the dining hall or other campus spaces. What lessons have you learned in life thus far? What will your classmates learn from you? In short, how has your lived experience shaped you?',
  ),
  // A.B. degree applicants (B.S.E. applicants get an engineering version).
  p(
    'princeton-3',
    250,
    'why',
    'As a research institution that also prides itself on its liberal arts curriculum, Princeton allows students to explore areas across the humanities and the arts, the natural sciences, and the social sciences. What academic areas most pique your curiosity, and how do the programs offered at Princeton suit your particular interests?',
  ),
  p('princeton-4', 50, 'short', 'What is a new skill you would like to learn in college?'),
  p('princeton-5', 50, 'short', 'What brings you joy?'),
  p('princeton-6', 50, 'short', 'What song represents the soundtrack of your life at this moment?'),

  p(
    'georgetown-1',
    250,
    'community',
    'Briefly discuss the significance to you of the school or summer activity in which you have been most involved.',
  ),
  p(
    'georgetown-2',
    650,
    'identity',
    'As Georgetown is a diverse community, the Admissions Committee would like to know more about you in your own words. Please submit a brief personal or creative essay which you feel best describes you and reflects on your personal background and individual experiences, skills, and talents.',
  ),
  // School-specific essay: the College of Arts & Sciences version.
  p(
    'georgetown-3',
    500,
    'why',
    'Founded in 1789, the Georgetown College of Arts & Sciences is committed to the Jesuit traditions of an integrated education and of productive research in the natural sciences, humanities, social sciences, and fine arts. Describe your interest in studying in the College of Arts & Sciences. Applicants interested in the sciences, mathematics, or languages are encouraged to make specific reference to their choice of major.',
  ),
  p(
    'georgetown-4',
    250,
    'community',
    'In all our lives, we interact with people who hold different viewpoints than our own. Describe such an event you experienced. What did you learn from the experience?',
  ),

  ...ucPiqs('uc-berkeley'),
  ...ucPiqs('ucla'),

  // USC does not publish its short answer prompts on its site.
  p(
    'usc-1',
    250,
    'why',
    'Describe how you plan to pursue your academic interests and why you want to explore them at USC specifically. Please feel free to address your first- and second-choice major selections.',
    { unverified: true },
  ),
  p('usc-2', 20, 'short', 'Describe yourself in three words.', { unverified: true }),
  p('usc-3', 20, 'short', 'What is your dream job?', { unverified: true }),

  p(
    'cmu-1',
    300,
    'intellectual',
    "Most students choose their intended major or area of study based on a passion or inspiration that's developed over time — what passion or inspiration led you to choose this area of study?",
  ),
  p(
    'cmu-2',
    300,
    'intellectual',
    'Many students pursue college for a specific degree, career opportunity or personal goal. Whichever it may be, learning will be critical to achieve your ultimate goal. As you think ahead to the process of learning during your college years, how will you define a successful college experience?',
  ),
  p(
    'cmu-3',
    300,
    'identity',
    "Consider your application as a whole. What do you personally want to emphasize about your application for the admission committee's consideration? Highlight something that's important to you or something you haven't had a chance to share. Tell us, don't show us (no websites please).",
  ),

  // UVA does not publish its prompt on its site.
  p(
    'uva-1',
    250,
    'identity',
    'What about your individual background, perspective, or experience will serve as a source of strength for you or those around you at UVA?',
    { unverified: true },
  ),

  p(
    'michigan-1',
    300,
    'community',
    'At the University of Michigan, we are focused on developing leaders and citizens who will challenge the present and enrich the future. In your essay, share with us how you are prepared to contribute to these goals. This could include the people, places, experiences, or aspirations that have shaped your journey and future plans.',
  ),
  p(
    'michigan-2',
    550,
    'why',
    'Describe the unique qualities that attract you to the specific undergraduate college or school (including preferred admission and dual degree programs) to which you are applying at the University of Michigan. How would that curriculum support your interests?',
  ),

  p(
    'washu-1',
    250,
    'intellectual',
    'Please tell us what you are interested in studying at college and why.',
  ),

  // BU confirms a supplemental essay but does not publish its text.
  p('bu-1', 250, 'why', 'What about being a student at Boston University most excites you?', {
    unverified: true,
  }),

  // Tulane's "why Tulane" essay is optional; its text is not published.
  p(
    'tulane-1',
    250,
    'why',
    'Describe why you are interested in joining the Tulane community. Consider your experiences, talents, and values to illustrate what you would contribute to the Tulane community if admitted.',
    { unverified: true },
  ),

  p(
    'purdue-1',
    250,
    'why',
    'How will opportunities at Purdue support your interests, both in and out of the classroom?',
  ),
  p(
    'purdue-2',
    250,
    'intellectual',
    'Briefly discuss your reasons for choosing your major and your interest in studying at this campus location (Indianapolis or West Lafayette).',
  ),

  // The site states no word limit; 500 is kept from the old seed.
  p(
    'wisconsin-1',
    500,
    'why',
    'Tell us why you would like to attend the University of Wisconsin–Madison. In addition, please include why you are interested in studying the major(s) you have selected. If you selected undecided, please describe your areas of possible academic interest.',
  ),

  // About 150 words each.
  p(
    'uiuc-2',
    150,
    'intellectual',
    'Please explain your interest in your second-choice major or your overall academic or career goals.',
  ),
  p(
    'uiuc-3',
    150,
    'intellectual',
    "Explain, in detail, an experience you've had in the past 3 to 4 years related to your first-choice major. This can be an experience from an extracurricular activity, in a class you've taken, or through something else.",
  ),
  p(
    'uiuc-4',
    150,
    'why',
    'Describe your personal and/or career goals after graduating from Illinois and how your selected first-choice major will help you achieve them.',
  ),

  p(
    'swarthmore-2',
    250,
    'identity',
    'Swarthmore College maintains an ongoing commitment of building a diverse, equitable, and inclusive residential community dedicated to rigorous intellectual inquiry. All who engage in our community are empowered through the open exchange of ideas guided by equity and social responsibility to thrive and contribute as bridge builders within global communities. Our identities and perspectives are supported and developed by our immediate contexts and lived experiences – in our neighborhoods, families, classrooms, communities of faith, and more. What aspects of your self-identity or personal background are most significant to you? Reflecting on the elements of your home, school, or other communities that have shaped your life, explain how you have grown in your ability to navigate differences when engaging with others, or demonstrated your ability to collaborate in communities other than your own.',
  ),
  p(
    'swarthmore-3',
    250,
    'intellectual',
    "Swarthmore's community of learners inspire one another through their collaborative and flexible approach to learning. Swarthmore students are comfortable with intellectual experimentation and connection of ideas across the humanities, social sciences, natural sciences, and interdisciplinary studies through a liberal arts education. Tell us about a topic that has fascinated you recently – either inside or outside of the classroom. What made you curious about this? Has this topic connected across other areas of your interests? How has this experience shaped you and what encourages you to keep exploring?",
  ),

  // Lehigh confirms a writing supplement but does not publish its text.
  p(
    'lehigh-1',
    200,
    'why',
    'How did you first learn about Lehigh University, and what motivated you to apply?',
    { unverified: true },
  ),
];
