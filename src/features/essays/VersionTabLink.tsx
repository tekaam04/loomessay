// Written with Claude Code
// One version tab in the essay editor ("Base draft", "Penn 150"): its label over
// its word count or word-limit chip. Selected = teal underline.
import { forwardRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

export const VersionTabLink = forwardRef<
  HTMLAnchorElement,
  { to: string; active: boolean; label: string; chip: ReactNode }
>(function VersionTabLink({ to, active, label, chip }, ref) {
  return (
    <Link
      to={to}
      replace
      ref={ref}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex shrink-0 flex-col items-start gap-1.5 px-4 py-2.5 text-14 whitespace-nowrap',
        active
          ? 'border-b-2 border-teal font-semibold text-teal'
          : 'border-b border-border text-muted-strong hover:bg-paper hover:text-ink',
      )}
    >
      {label}
      {chip}
    </Link>
  );
});
