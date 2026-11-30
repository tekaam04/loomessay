// Written with Claude Code
// Page frame from the Figma screens: 40 px side padding, 32 px top, a Source
// Serif 4 Semi Bold 30 px title with an optional Inter 16 subtitle, 24 px gap
// to the content, and an 80 px sticky bottom action bar.
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from './useDocumentTitle';

/**
 * Sticks to the bottom of the window inside the scrolling page area. The
 * status sits next to the buttons, or at the far left with `statusLeft`.
 */
export function BottomBar({
  children,
  status,
  statusLeft = false,
}: {
  children?: ReactNode;
  status?: ReactNode;
  statusLeft?: boolean;
}) {
  return (
    <div className="sticky bottom-0 z-20 mt-auto border-t border-border bg-white shadow-[0_-4px_16px_rgb(43_36_31/0.08)]">
      <div className="flex min-h-20 items-center justify-end gap-4 px-10 py-4">
        {status && (
          <div
            className={cn('text-16 text-muted-strong', statusLeft && 'mr-auto')}
            aria-live="polite"
          >
            {status}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/**
 * Standard page: sets the document title, shows the serif page title and
 * optional subtitle and actions, and renders an optional sticky bottom bar.
 */
export function Page({
  title,
  heading = title,
  subtitle,
  actions,
  titleActions,
  back,
  children,
  bottomBar,
  className,
}: {
  /** Used for <title>. */
  title: string;
  /** On-screen heading; defaults to `title`. */
  heading?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  /** Controls right beside the title (actions sit at the far right). */
  titleActions?: ReactNode;
  /** A link above the title ("← All essays"). */
  back?: ReactNode;
  children?: ReactNode;
  bottomBar?: ReactNode;
  className?: string;
}) {
  useDocumentTitle(title);
  return (
    <div className="flex min-h-full flex-col">
      <div className={cn('w-full flex-1 px-10 pt-8 pb-12', className)}>
        {back && <div className="mb-6">{back}</div>}
        <header className="mb-6 flex flex-wrap items-center gap-4">
          <div className="flex flex-col gap-2.5">
            <h1 className="font-serif text-title font-semibold">{heading}</h1>
            {subtitle && <p className="text-16 text-muted">{subtitle}</p>}
          </div>
          {titleActions && <div className="flex items-center gap-3">{titleActions}</div>}
          {actions && <div className="ml-auto flex items-center gap-3">{actions}</div>}
        </header>
        {children}
      </div>
      {bottomBar}
    </div>
  );
}

/** Dashed box for content that later steps fill in. */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-edge bg-white/60 p-6 text-14 text-muted">
      {children}
    </div>
  );
}

/** White card: 14 px radius, 1 px border, 28 × 24 px padding (Figma "Steps card"). */
export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  /** false for cards that hold a full-width list. */
  padded?: boolean;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-card border border-border bg-white',
        padded && 'px-7 py-6',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Small caps label used inside cards ("SET UP IN 4 STEPS", "NEXT DEADLINE"). */
export function CardLabel({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-12 font-semibold tracking-label text-muted">{children}</p>;
}
