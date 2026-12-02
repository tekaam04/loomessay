// Written with Claude Code
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { IconCheck } from './Icon';

export type SetupStepState = 'current' | 'done' | 'upcoming';

/**
 * One numbered row in the setup sidebar.
 * Current: teal badge. Done: green check, clickable. Upcoming: sand badge.
 * `highlighted` marks the page you are on (used by Edit setup, where every step is done).
 */
export function SetupStepRow({
  number,
  label,
  state,
  to,
  highlighted = state === 'current',
}: {
  number: number;
  label: string;
  state: SetupStepState;
  to?: string;
  highlighted?: boolean;
}) {
  const badge =
    state === 'done' ? (
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-green text-white">
        <IconCheck size={14} />
      </span>
    ) : (
      <span
        className={cn(
          'inline-flex size-6 shrink-0 items-center justify-center rounded-full text-12 font-semibold',
          state === 'current' ? 'bg-teal text-white' : 'bg-subtle text-muted-strong',
        )}
      >
        {number}
      </span>
    );

  const stateText =
    state === 'done' ? 'done' : state === 'current' ? 'current step' : 'not started';
  const content = (
    <>
      {badge}
      <span>{label}</span>
      <span className="sr-only">, {stateText}</span>
    </>
  );
  const classes = cn(
    'relative flex h-12 items-center gap-3 rounded-lg px-3 text-14',
    highlighted ? 'bg-teal-tint font-semibold text-teal' : 'text-muted-strong',
  );

  const clickable = state !== 'upcoming' && to;
  if (clickable) {
    return (
      <Link
        to={to}
        aria-current={highlighted ? 'step' : undefined}
        className={cn(classes, !highlighted && 'hover:bg-subtle')}
      >
        {content}
      </Link>
    );
  }
  return (
    <div aria-disabled={state === 'upcoming' || undefined} className={classes}>
      {content}
    </div>
  );
}
