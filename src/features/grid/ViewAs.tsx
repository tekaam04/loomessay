// Written with Claude Code
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { studentSchools } from '@/lib/mock';
import { schoolViewHref, type GridMode } from './paths';

/** View as chips: All, then each school. */
export function ViewAs({ mode, current }: { mode: GridMode; current?: string }) {
  const navigate = useNavigate();
  const allHref =
    mode === 'setup'
      ? '/setup/stories-by-school'
      : mode === 'edit'
        ? '/settings/setup/stories-by-school'
        : '/stories-by-school';
  const chip = (active: boolean) =>
    cn(
      'h-8 shrink-0 rounded-full border px-3 text-13 font-semibold',
      active ? 'border-teal bg-teal-tint text-teal-dark' : 'border-border bg-white hover:bg-subtle',
    );
  return (
    <div
      role="group"
      aria-label="View as"
      className="flex max-w-xl items-center gap-1.5 overflow-x-auto pb-1"
    >
      <span className="shrink-0 text-13 text-muted">View as</span>
      <button
        type="button"
        aria-pressed={!current}
        className={chip(!current)}
        onClick={() => navigate(allHref)}
      >
        All
      </button>
      {studentSchools().map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={current === s.id}
          className={chip(current === s.id)}
          onClick={() => navigate(schoolViewHref(mode, s.id))}
        >
          {s.shortName}
        </button>
      ))}
    </div>
  );
}
