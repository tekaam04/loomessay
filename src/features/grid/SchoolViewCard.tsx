// Written with Claude Code
// "{School} reads N essays" (BUILD_GUIDE section 14; Figma "Penn sees"): the
// sides of the student that school sees, from lib/schoolView. One row per
// tag with one dot per essay; a tag no essay shows says "Not shown" in
// marigold, with a hint naming a story this school won't hear.
import { cn } from '@/lib/cn';
import type { SchoolView } from '@/lib/schoolView';

export function SchoolViewCard({ schoolName, view }: { schoolName: string; view: SchoolView }) {
  const n = view.essayCount;
  const hints = view.rows.flatMap((r) => (r.hint ? [r.hint] : []));
  return (
    <section
      aria-label={`What ${schoolName} sees`}
      className="flex flex-col gap-2 rounded-card border border-border bg-white px-[18px] py-3.5 shadow-[0_8px_24px_rgb(43_36_31/0.14)]"
    >
      <h2 className="text-14 leading-[1.3] font-semibold text-ink">
        {schoolName} reads {n} {n === 1 ? 'essay' : 'essays'}
      </h2>
      {view.rows.length === 0 && (
        <p className="text-12 text-muted">Tag your stories to see what {schoolName} learns.</p>
      )}
      <ul className="flex flex-col gap-2">
        {view.rows.map((r) => {
          const filled = r.dots.filter(Boolean).length;
          return (
            <li key={r.tag} className="flex items-center gap-2.5 text-12 leading-[1.3]">
              <span
                className={cn(
                  'w-[78px] shrink-0 truncate font-semibold',
                  r.shown ? 'text-ink' : 'text-marigold-text',
                )}
              >
                {r.tag}
              </span>
              <span
                className="flex shrink-0 gap-[3px]"
                role="img"
                aria-label={`${filled} of ${n} ${n === 1 ? 'essay' : 'essays'}`}
              >
                {r.dots.map((on, i) => (
                  <span
                    key={i}
                    className={cn(
                      'size-2.5 rounded-full border',
                      on ? 'border-muted-strong bg-muted-strong' : 'border-muted-strong bg-white',
                    )}
                  />
                ))}
              </span>
              <span
                title={r.label}
                className={cn('min-w-0 truncate', r.shown ? 'text-muted' : 'text-marigold-text')}
              >
                {r.label}
              </span>
            </li>
          );
        })}
      </ul>
      {hints.map((h) => (
        <p
          key={h}
          className="self-start rounded-lg bg-marigold-tint px-2.5 py-1.5 text-12 leading-[1.3] font-semibold text-marigold-text"
        >
          {h}
        </p>
      ))}
    </section>
  );
}
