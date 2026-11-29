<!-- Written with Claude Code -->
# School prompt check, 2026–27 cycle

Checked on 2026-11-29 against each school's own admissions site. Source of truth for the seed: `src/lib/mock/schools.ts` and `src/lib/mock/moreSchools.ts`.

## Couldn't verify (check by hand)

These schools confirm they ask a supplement but don't publish its text. Update (2026-11-29): their old prompts were removed from the seed and the schools are marked `needs_student_prompts`, so each student adds their own prompts ("Add its prompts" in the school list).

| School | Prompt | Words | Page checked |
|---|---|---|---|
| Emory | What academic areas are you interested in exploring… | 200 | https://apply.emory.edu/apply/first-year |
| USC | Describe how you plan to pursue your academic… | 250 | https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/ |
| USC | Describe yourself in three words. | 20 | https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/ |
| USC | What is your dream job? | 20 | https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/ |
| UVA | What about your individual background, perspective, or experience… | 250 | https://admission.virginia.edu/admission/deadlines-instructions |
| BU | What about being a student at Boston University… | 250 | https://www.bu.edu/admissions/apply/first-year/ |
| Tulane | Describe why you are interested in joining the… | 250 | https://admission.tulane.edu/plan-for-college |
| Lehigh | How did you first learn about Lehigh University,… | 200 | https://www2.lehigh.edu/admissions/admissions-requirements |

## Every prompt

| School | Prompt (first words) | Words | Status | Source |
|---|---|---|---|---|
| Penn | Write a short thank-you note to someone you… | 200 | fixed | https://admissions.upenn.edu/how-to-apply/preparing-your-application/writing |
| Penn | How will you explore community at Penn? Consider… | 200 | fixed | https://admissions.upenn.edu/how-to-apply/preparing-your-application/writing |
| Penn | The College of Arts and Sciences is designed… | 200 | fixed | https://admissions.upenn.edu/how-to-apply/preparing-your-application/writing |
| Duke | What is your impression of Duke as a… | 250 | fixed | https://admissions.duke.edu/apply/ |
| Duke | We believe a wide range of viewpoints and… | 250 | fixed | https://admissions.duke.edu/apply/ |
| Duke | We all belong to communities defined by place,… | 250 | added | https://admissions.duke.edu/apply/ |
| Brown | "There is something distinctive about Brown students. It… | 250 | fixed | https://admission.brown.edu/apply/how-apply |
| Brown | Students entering Brown often find that making their… | 250 | fixed | https://admission.brown.edu/apply/how-apply |
| Brown | Brown students care deeply about their work and… | 150 | fixed | https://admission.brown.edu/apply/how-apply |
| Brown | If you could teach a class on any… | 150 | added | https://admission.brown.edu/apply/how-apply |
| Rice | Please explain what draws you to the academic… | 150 | fixed | https://admission.rice.edu/apply/first-year-domestic-applicants |
| Rice | Based upon your exploration of Rice University, what… | 150 | fixed | https://admission.rice.edu/apply/first-year-domestic-applicants |
| Rice | Rice is strengthened by its diverse community of… | 500 | fixed | https://admission.rice.edu/apply/first-year-domestic-applicants |
| Rice | The Residential College System is at the heart… | 500 | added | https://admission.rice.edu/apply/first-year-domestic-applicants |
| Northwestern | We want to be sure we're considering your… | 300 | fixed | https://admissions.northwestern.edu/apply/requirements.html |
| Columbia | In college/university, students are often challenged in ways… | 150 | fixed | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Columbia | Why are you interested in attending Columbia University?… | 150 | fixed | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Columbia | List the titles of texts, resources and outlets… | 100 | added | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Columbia | Tell us about an aspect of your life… | 150 | added | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Columbia | At Columbia, students representing a wide range of… | 150 | added | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Columbia | What attracts you to your preferred areas of… | 150 | added | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Cornell | At the College of Arts and Sciences, your… | 650 | fixed | https://admissions.cornell.edu/first-year-arts-sciences-applicants |
| Yale | Tell us about a topic or idea that… | 200 | fixed | https://admissions.yale.edu/essay-topics |
| Yale | If you could teach any college course, write… | 35 | added | https://admissions.yale.edu/essay-topics |
| Yale | What is one aspect of yourself that you… | 35 | added | https://admissions.yale.edu/essay-topics |
| Yale | What is something about you that is not… | 35 | added | https://admissions.yale.edu/essay-topics |
| Yale | Reflect on a time you discussed an issue… | 400 | added | https://admissions.yale.edu/essay-topics |
| Yale | Reflect on your membership in a community to… | 400 | added | https://admissions.yale.edu/essay-topics |
| Yale | Reflect on an element of your personal experience… | 400 | added | https://admissions.yale.edu/essay-topics |
| Stanford | What is the most significant challenge that society… | 50 | matched | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | The Stanford community is deeply curious and driven… | 250 | fixed | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | How did you spend your last two summers? | 50 | added | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | What historical moment or event do you wish… | 50 | added | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | Briefly elaborate on one of your extracurricular activities,… | 50 | added | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | List five things that are important to you. | 50 | added | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | Virtually all of Stanford's undergraduates live on campus.… | 250 | added | https://admission.stanford.edu/apply/first-year/apply.html |
| Stanford | Please describe what aspects of your life experiences,… | 250 | added | https://admission.stanford.edu/apply/first-year/apply.html |
| Dartmouth | As you seek admission to Dartmouth's Class of… | 100 | fixed | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | There is a Quaker saying: Let your life… | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | "Be yourself," Oscar Wilde advised. "Everyone else is… | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | What excites you? | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | Labor leader and civil rights activist Dolores Huerta… | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | In an Instagram post, best-selling British author Matt… | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | The social and family interactions of wild chimpanzees… | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | Celebrate your nerdy side. | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Dartmouth | "It's not easy being green…" was the frequent… | 250 | added | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Vanderbilt | Vanderbilt University's motto, Crescere aude, is Latin for… | 250 | fixed | https://admissions.vanderbilt.edu/apply/personal-essay-and-short-answer-prompts/ |
| Johns Hopkins | At Johns Hopkins, community is built through dialogue,… | 350 | fixed | https://apply.jhu.edu/hopkins-insider/advice-for-crafting-your-supplemental-essay/ |
| Tufts | Please describe how you have learned about and… | 150 | fixed | https://admissions.tufts.edu/apply/short-answer-questions/ |
| Tufts | Tell us about one of your favorite school… | 200 | added | https://admissions.tufts.edu/apply/short-answer-questions/ |
| UChicago | How does the University of Chicago, as you… | 350 | matched | https://collegeadmissions.uchicago.edu/apply/essay/ |
| UChicago | Food for thought: How do thoughts eat? | 650 | added | https://collegeadmissions.uchicago.edu/apply/essay/ |
| UChicago | The James Webb Space Telescope, launched in 2021,… | 650 | added | https://collegeadmissions.uchicago.edu/apply/essay/ |
| UChicago | Sometimes metaphors get mixed up. For one reason… | 650 | added | https://collegeadmissions.uchicago.edu/apply/essay/ |
| UChicago | The Olympics have long celebrated the pinnacle of… | 650 | added | https://collegeadmissions.uchicago.edu/apply/essay/ |
| UChicago | AI: Allen Iverson. NASA, or the North American… | 650 | added | https://collegeadmissions.uchicago.edu/apply/essay/ |
| UChicago | In the spirit of adventurous inquiry, choose one… | 650 | added | https://collegeadmissions.uchicago.edu/apply/essay/ |
| Emory | What academic areas are you interested in exploring… | 200 | couldn't verify | https://apply.emory.edu/apply/first-year |
| MIT | What field of study appeals to you the… | 200 | fixed | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | How did you manage a situation or challenge… | 200 | fixed | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | While some reach their goals following well-trodden paths,… | 200 | added | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | How have your personal and academic experiences influenced… | 200 | added | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | What do you do just for fun? | 50 | added | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | Who is someone you admire, whether you know… | 50 | added | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | What's a topic, academic or non-academic, that you… | 50 | added | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | MIT values both "generalists" with varied interests and… | 50 | added | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| Notre Dame | Everyone has different priorities when considering their higher… | 150 | added | https://admissions.nd.edu/apply/how-to-apply/ |
| Notre Dame | How does faith influence the decisions you make? | 100 | added | https://admissions.nd.edu/apply/how-to-apply/ |
| Notre Dame | What is distinctive about your personal experiences and… | 100 | added | https://admissions.nd.edu/apply/how-to-apply/ |
| Notre Dame | Notre Dame's undergraduate experience is characterized by a… | 100 | added | https://admissions.nd.edu/apply/how-to-apply/ |
| Notre Dame | What would you fight for? | 100 | added | https://admissions.nd.edu/apply/how-to-apply/ |
| Harvard | Harvard has long recognized the importance of enrolling… | 150 | fixed | https://college.harvard.edu/admissions/apply/application-requirements |
| Harvard | Describe a time when you strongly disagreed with… | 150 | matched | https://college.harvard.edu/admissions/apply/application-requirements |
| Harvard | Briefly describe any of your extracurricular activities, employment… | 150 | matched | https://college.harvard.edu/admissions/apply/application-requirements |
| Harvard | How do you hope to use your Harvard… | 150 | matched | https://college.harvard.edu/admissions/apply/application-requirements |
| Harvard | Top 3 things your roommates might like to… | 150 | matched | https://college.harvard.edu/admissions/apply/application-requirements |
| Princeton | Princeton has a longstanding commitment to understanding our… | 250 | matched | https://admission.princeton.edu/apply/princeton-specific-questions |
| Princeton | Princeton values community and encourages students, faculty, staff… | 500 | fixed | https://admission.princeton.edu/apply/princeton-specific-questions |
| Princeton | As a research institution that also prides itself… | 250 | matched | https://admission.princeton.edu/apply/princeton-specific-questions |
| Princeton | What is a new skill you would like… | 50 | matched | https://admission.princeton.edu/apply/princeton-specific-questions |
| Princeton | What brings you joy? | 50 | matched | https://admission.princeton.edu/apply/princeton-specific-questions |
| Princeton | What song represents the soundtrack of your life… | 50 | matched | https://admission.princeton.edu/apply/princeton-specific-questions |
| Georgetown | Briefly discuss the significance to you of the… | 250 | matched | https://uadmissions.georgetown.edu/apply/first-year-applicants/application-requirements-and-forms/ |
| Georgetown | As Georgetown is a diverse community, the Admissions… | 650 | fixed | https://uadmissions.georgetown.edu/apply/first-year-applicants/application-requirements-and-forms/ |
| Georgetown | Founded in 1789, the Georgetown College of Arts… | 500 | fixed | https://uadmissions.georgetown.edu/apply/first-year-applicants/application-requirements-and-forms/ |
| Georgetown | In all our lives, we interact with people… | 250 | added | https://uadmissions.georgetown.edu/apply/first-year-applicants/application-requirements-and-forms/ |
| UC Berkeley | Describe an example of your leadership experience in… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | Every person has a creative side, and it… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | What would you say is your greatest talent… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | Describe how you have taken advantage of a… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | Describe the most significant challenge you have faced… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | Think about an academic subject that inspires you.… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | What have you done to make your school… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UC Berkeley | Beyond what has already been shared in your… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | Describe an example of your leadership experience in… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | Every person has a creative side, and it… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | What would you say is your greatest talent… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | Describe how you have taken advantage of a… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | Describe the most significant challenge you have faced… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | Think about an academic subject that inspires you.… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | What have you done to make your school… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| UCLA | Beyond what has already been shared in your… | 350 | matched | https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html |
| USC | Describe how you plan to pursue your academic… | 250 | couldn't verify | https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/ |
| USC | Describe yourself in three words. | 20 | couldn't verify | https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/ |
| USC | What is your dream job? | 20 | couldn't verify | https://admission.usc.edu/prospective-students/how-to-apply/first-year-students/ |
| Carnegie Mellon | Most students choose their intended major or area… | 300 | matched | https://www.cmu.edu/admission/admission/admission-consideration |
| Carnegie Mellon | Many students pursue college for a specific degree,… | 300 | matched | https://www.cmu.edu/admission/admission/admission-consideration |
| Carnegie Mellon | Consider your application as a whole. What do… | 300 | matched | https://www.cmu.edu/admission/admission/admission-consideration |
| UVA | What about your individual background, perspective, or experience… | 250 | couldn't verify | https://admission.virginia.edu/admission/deadlines-instructions |
| Michigan | At the University of Michigan, we are focused… | 300 | fixed | https://admissions.umich.edu/apply/first-year-applicants/essay-questions |
| Michigan | Describe the unique qualities that attract you to… | 550 | fixed | https://admissions.umich.edu/apply/first-year-applicants/essay-questions |
| WashU | Please tell us what you are interested in… | 250 | fixed | https://admissions.washu.edu/how-to-apply/first-year-us-applicants/ |
| BU | What about being a student at Boston University… | 250 | couldn't verify | https://www.bu.edu/admissions/apply/first-year/ |
| Tulane | Describe why you are interested in joining the… | 250 | couldn't verify | https://admission.tulane.edu/plan-for-college |
| Purdue | How will opportunities at Purdue support your interests,… | 250 | matched | https://admissions.purdue.edu/become-student/guide/ |
| Purdue | Briefly discuss your reasons for choosing your major… | 250 | fixed | https://admissions.purdue.edu/become-student/guide/ |
| UW–Madison | Tell us why you would like to attend… | 500 | matched | https://admissions.wisc.edu/required-materials/ |
| Illinois | Please explain your interest in your second-choice major… | 150 | fixed | https://www.admissions.illinois.edu/essays/ |
| Illinois | Explain, in detail, an experience you've had in… | 150 | added | https://www.admissions.illinois.edu/essays/ |
| Illinois | Describe your personal and/or career goals after graduating… | 150 | added | https://www.admissions.illinois.edu/essays/ |
| Swarthmore | Swarthmore College maintains an ongoing commitment of building… | 250 | added | https://www.swarthmore.edu/admissions-aid/apply-a-first-year-student |
| Swarthmore | Swarthmore's community of learners inspire one another through… | 250 | added | https://www.swarthmore.edu/admissions-aid/apply-a-first-year-student |
| Lehigh | How did you first learn about Lehigh University,… | 200 | couldn't verify | https://www2.lehigh.edu/admissions/admissions-requirements |
| Northwestern | What draws you to Northwestern, and how do… | | removed (no longer asked) | https://admissions.northwestern.edu/apply/requirements.html |
| Columbia | List a few words or phrases that describe… | | removed (no longer asked) | https://undergrad.admissions.columbia.edu/apply/process/columbia-questions |
| Yale | What is it about Yale that has led… | | removed (no longer asked) | https://admissions.yale.edu/essay-topics |
| Yale | What inspires you? | | removed (no longer asked) | https://admissions.yale.edu/essay-topics |
| Dartmouth | Tell us about a setback or obstacle you… | | removed (no longer asked) | https://admissions.dartmouth.edu/glossary-term/writing-supplement |
| Tufts | It's cool to love learning. What excites your… | | removed (no longer asked) | https://admissions.tufts.edu/apply/short-answer-questions/ |
| UChicago | Pick a question you cannot stop thinking about... | | removed (not a 2026-27 option) | https://collegeadmissions.uchicago.edu/apply/essay/ |
| MIT | Describe the world you come from... | | removed (no longer asked) | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| MIT | Describe one way you have collaborated with people… | | removed (no longer asked) | https://mitadmissions.org/apply/firstyear/essays-activities-academics/ |
| Notre Dame | What excites you about the University of Notre… | | removed (no longer asked) | https://admissions.nd.edu/apply/how-to-apply/ |
| Notre Dame | Tell us about a community you belong to... | | removed (no longer asked) | https://admissions.nd.edu/apply/how-to-apply/ |
| NYU | We would like to know more about your… | | removed (only an optional bridge-building essay now) |  |
| Georgia Tech | Why do you want to study your chosen… | | removed (transfer-only; first-years write the Common App essay only) |  |
| UNC | Discuss one of your personal qualities... | | removed (UNC removed its short answers for 2026-27) |  |
| UNC | Discuss an academic topic that you're excited to… | | removed (UNC removed its short answers for 2026-27) |  |
| Illinois | Explain your interest in the major you selected… | | removed (now the transfer prompt) | https://www.admissions.illinois.edu/essays/ |
| Indiana | Describe your academic and career plans... | | removed (only for Apply IU applicants, not Common App) |  |
| Swarthmore | Please write about why you are interested in… | | removed (no longer asked) | https://www.swarthmore.edu/admissions-aid/apply-a-first-year-student |
