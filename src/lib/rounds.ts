// Written with Claude Code
// Application rounds (Issues log #9, BUILD_GUIDE section 10). A school offers
// the rounds it has a date for (school_deadlines) plus Regular; the student
// picks one per school (student_schools.round, default Regular). Every
// deadline in Loom is the chosen round's date, or the date the student typed
// when that round has none.

export const ROUNDS = ['ed1', 'ed2', 'ea', 'ea2', 'rea', 'rd'] as const;
export type Round = (typeof ROUNDS)[number];

export const ROUND_LABELS: Record<Round, string> = {
  ed1: 'Early Decision I',
  ed2: 'Early Decision II',
  ea: 'Early Action',
  ea2: 'Early Action II',
  rea: 'Restrictive Early Action',
  rd: 'Regular',
};

export const isRound = (v: unknown): v is Round => ROUNDS.includes(v as Round);

/** Round dates a school has, as ISO timestamps in UTC. */
export type RoundDeadlines = Partial<Record<Round, string>>;

/** The rounds to offer for a school: those with a date, then Regular (always), in ROUNDS order. */
export function offeredRounds(deadlines: RoundDeadlines | undefined, chosen?: Round): Round[] {
  return ROUNDS.filter((r) => r === 'rd' || r === chosen || !!deadlines?.[r]);
}

/**
 * The deadline that counts for a school: the chosen round's date, else the
 * student's own date for it, else (Regular only) the school's Regular date.
 * null = no date yet; the student can type one.
 */
export function roundDeadline(
  school: { deadlineAt: string | null; deadlines?: RoundDeadlines },
  choice: { round?: Round; customDeadlineAt?: string | null } | undefined,
): string | null {
  const round = choice?.round ?? 'rd';
  const own = school.deadlines?.[round] ?? (round === 'rd' ? school.deadlineAt : null) ?? null;
  return own ?? choice?.customDeadlineAt ?? null;
}

/** The school's round dates with its Regular date filled in from deadlineAt when missing. */
export function withRegular(school: {
  deadlineAt: string | null;
  deadlines?: RoundDeadlines;
}): RoundDeadlines {
  const d = { ...school.deadlines };
  if (!d.rd && school.deadlineAt) d.rd = school.deadlineAt;
  return d;
}

/** True when the chosen round has no date of its own (so the student types one). */
export function needsOwnDate(deadlines: RoundDeadlines | undefined, round: Round = 'rd'): boolean {
  return !deadlines?.[round];
}
