// Written with Claude Code
// Hand matches the name rules in schoolData.ts can't settle (Issues log #9).
// Each was checked by hand against College Scorecard (unit id = IPEDS id):
// mostly a flagship whose Scorecard name carries a campus ("University of
// Washington-Seattle Campus") next to sibling campuses, or a grid name written
// differently ("SUNY Stony Brook University"). Branch campuses abroad (Qatar,
// Madrid, Japan) and Johnson & Wales Charlotte stay unmatched on purpose.

/** Common App grid name (exactly as parsed) → Scorecard unit id; null = leave unmatched. */
export const gridOverrides: Record<string, number | null> = {
  'Air Force Academy': 128328,
  'Arizona State University': 104151,
  'Bethel University (Indiana)': 150145,
  'Bethel University-TN': 219718,
  'Grace College': 150677,
  'Hobart and William Smith Colleges': 191630,
  'Hult International Business School – U.S, U.K, Dubai': 164368,
  'Indiana University Bloomington - Flagship Campus': 151351,
  'Indiana Wesleyan University (Marion)': 151801,
  'Kent State University': 203517,
  'Laguna College of Art + Design': 117168,
  'Lincoln University of Pennsylvania': 213598,
  'List College The Jewish Theological Seminary': 192040,
  'Louisiana State University A&M-Baton Rouge': 159391,
  'Marian University - Indiana': 151786,
  'Marian University - Wisconsin': 239080,
  'Miami University (Ohio)': 204024,
  'Millersville University': 214041,
  "Mount Saint Mary's University Los Angeles": 119173,
  "Mount St. Mary's University": 163462,
  'North Carolina State University': 199193,
  'Oberlin College of Arts and Sciences': 204501,
  'Ole Miss - The University of Mississippi': 176017,
  'Rutgers University': 186380,
  "Saint Joseph's University": 215770,
  "Saint Mary's College, Notre Dame, Indiana": 152390,
  'Sewanee: The University of the South': 221519,
  'SUNY Binghamton University': 196079,
  'SUNY Buffalo State': 196130,
  'SUNY College at Brockport': 196121,
  'SUNY College at Old Westbury': 196237,
  'SUNY Farmingdale State College': 196042,
  'SUNY Fredonia': 196158,
  'SUNY New Paltz': 196176,
  'SUNY Purchase': 196219,
  'SUNY Stony Brook University': 196097,
  'SUNY University at Buffalo': 196088,
  'SUNY, University at Albany': 196060,
  'Texas A&M University': 228723,
  'The Citadel, The Military College of South Carolina': 217864,
  "The Master's University": 117751,
  'The University of Oklahoma': 207500,
  'UMBC: University of Maryland, Baltimore County': 163268,
  'University of Akron': 200800,
  'University of Colorado Denver': 126562,
  'University of Maryland': 163286,
  'University of Michigan': 170976,
  'University of Missouri': 178396,
  'University of North Carolina Greensboro': 199148,
  'University of Pittsburgh': 215293,
  'University of Saint Francis-Fort Wayne Indiana': 152336,
  'University of St. Thomas - Houston': 227863,
  'University of Washington': 236948,
  'University of Washington Bothell': 377555,
  'University of Washington Tacoma': 377564,
  'University of Wisconsin- Stout Polytechnic': 240417,
  'Westminster College (Missouri)': 179946,
  'Westminster College (Pennsylvania)': 216807,
  'William Paterson University of NJ': 187444,
};

/** Loom's verified school id → Scorecard unit id. */
export const verifiedOverrides: Record<string, number> = {
  michigan: 170976, // University of Michigan-Ann Arbor (Dearborn and Flint share the base name)
};
