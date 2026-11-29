// Written with Claude Code
// "View as" chips (Figma "View as"): All, then each of the student's schools.
// A school chip opens School view (?view=<schoolId>); All returns to the grid.
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';
import type { School } from '@/lib/types';
import { gridPath, schoolViewHref, type GridMode } from './paths';

export function ViewAs({
  mode,
  schools,
  current,
}: {
  mode: GridMode;
  schools: Pick<School, 'id' | 'shortName'>[];
  current?: string;
}) {
  const navigate = useNavigate();
  const chip = (active: boolean) =>
    cn(
      'h-8 shrink-0 rounded-full border px-3 text-13 font-semibold transition-colors',
      active ? 'border-ink bg-ink text-white' : 'border-border bg-white text-ink hover:bg-subtle',
    );
  return (
    <div
      role="group"
      aria-label="View as"
      className="flex max-w-[560px] items-center gap-1.5 overflow-x-auto py-1"
    >
      <span className="shrink-0 pr-1 text-13 text-muted">View as</span>
      <button
        type="button"
        aria-pressed={!current}
        className={chip(!current)}
        onClick={() => navigate(gridPath(mode))}
      >
        All
      </button>
      {schools.map((s) => (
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
