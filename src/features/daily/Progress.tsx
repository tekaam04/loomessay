// Written with Claude Code
// Progress marks for Home and the schools table (Figma "Home", "Schools"):
// one segment per essay (drafted is dark, all complete turns green), or a
// thin bar filled to the share drafted.
import { cn } from '@/lib/cn';
import type { SchoolProgress } from '@/lib/home';

export function SegmentBar({ progress }: { progress: SchoolProgress }) {
  const done = progress.total > 0 && progress.complete === progress.total;
  return (
    <span
      className="flex min-w-0 gap-1"
      role="img"
      aria-label={`${progress.drafted} of ${progress.total} essays drafted`}
    >
      {progress.statuses.map((s, i) => (
        <span
          key={i}
          className={cn(
            'h-1.5 max-w-11 min-w-1.5 flex-1 rounded-full',
            done ? 'bg-green' : s === 'not-started' ? 'bg-subtle' : 'bg-muted-strong',
          )}
        />
      ))}
    </span>
  );
}

export function LineBar({ progress }: { progress: SchoolProgress }) {
  const share = progress.total ? progress.drafted / progress.total : 0;
  const done = progress.total > 0 && progress.complete === progress.total;
  return (
    <span className="block h-1.5 w-16 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
      <span
        className={cn('block h-full rounded-full', done ? 'bg-green' : 'bg-muted-strong')}
        style={{ width: `${Math.round(share * 100)}%` }}
      />
    </span>
  );
}
