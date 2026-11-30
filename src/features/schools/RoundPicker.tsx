// Written with Claude Code
// The round a student applies in for one school (Issues log #9, BUILD_GUIDE
// section 10): a dropdown of the rounds the school offers (default Regular)
// and that round's deadline. When the round has no date (rolling, or Loom has
// none), a date box takes its place; the date saves as 11:59 pm Eastern.
// Used on Add schools rows and the school page.
import { useId } from 'react';
import { useStudentStore, type CatalogSchool } from '@/app/studentStore';
import { IconChevronDown } from '@/components';
import { cn } from '@/lib/cn';
import { easternToUtc, utcToEastern } from '@/lib/addedSchools';
import { needsOwnDate, offeredRounds, ROUND_LABELS, type Round } from '@/lib/rounds';
import { formatDeadlineDate } from '@/lib/timezone';
import type { StudentSchool } from '@/lib/types';

const controlClass =
  'h-9 rounded-lg border border-muted bg-white text-13 text-ink outline-none focus:border-2 focus:border-teal';

export function RoundPicker({
  school,
  row,
  timeZone,
  className,
}: {
  /** A school from listSchools: deadlines has every round's own date. */
  school: CatalogSchool;
  row: StudentSchool | undefined;
  timeZone: string;
  className?: string;
}) {
  const id = useId();
  const setRound = useStudentStore((s) => s.setRound);
  const setOwnDeadline = useStudentStore((s) => s.setOwnDeadline);
  const round: Round = row?.round ?? 'rd';
  const rounds = offeredRounds(school.deadlines, round);
  const typed = needsOwnDate(school.deadlines, round);

  return (
    <span className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="relative">
        <label htmlFor={`${id}-round`} className="sr-only">
          Round for {school.shortName}
        </label>
        <select
          id={`${id}-round`}
          value={round}
          onChange={(e) => setRound(school.id, e.target.value as Round)}
          className={cn(controlClass, 'appearance-none pr-8 pl-2.5 focus:pl-[9px]')}
        >
          {rounds.map((r) => (
            <option key={r} value={r}>
              {ROUND_LABELS[r]}
            </option>
          ))}
        </select>
        <IconChevronDown
          size={16}
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted"
        />
      </span>
      {typed ? (
        <input
          type="date"
          aria-label={`${ROUND_LABELS[round]} deadline for ${school.shortName}`}
          title="No date for this round yet. Type yours (11:59 pm Eastern)."
          value={row?.customDeadlineAt ? utcToEastern(row.customDeadlineAt).date : ''}
          onChange={(e) =>
            setOwnDeadline(school.id, e.target.value ? easternToUtc(e.target.value) : null)
          }
          className={cn(controlClass, 'px-2 focus:px-[7px]')}
        />
      ) : (
        <span className="text-14 whitespace-nowrap text-muted-strong">
          Due {formatDeadlineDate(school.deadlineAt, timeZone)}
        </span>
      )}
    </span>
  );
}
