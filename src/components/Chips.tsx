// Written with Claude Code
// Chips from the Figma component library: Status pill, Limit chip and Tag toggle.
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { wordLimitLabel, wordLimitStatus, type WordLimitStatus } from '@/lib/wordLimit';
import { IconAlertCircle, IconCheck, IconCheckCircle, IconClock, type IconComponent } from './Icon';

export type ChipTone = 'neutral' | 'teal' | 'marigold' | 'terracotta' | 'green';

const toneClasses: Record<ChipTone, string> = {
  neutral: 'bg-subtle text-muted-strong',
  teal: 'bg-teal-tint text-teal-dark',
  marigold: 'bg-marigold-tint text-marigold-text',
  terracotta: 'bg-terracotta-fill text-terracotta',
  green: 'bg-green-fill text-green-text',
};

/**
 * A small read-only pill: counts, "In 2 groups", "Not used yet"...
 * Figma "Status pill" / "Limit chip": 12 px radius, Inter 12 Semi Bold.
 */
export function StatusChip({
  tone = 'neutral',
  icon: Icon,
  children,
  className,
}: {
  tone?: ChipTone;
  icon?: IconComponent | LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-xl py-1 text-12 font-semibold whitespace-nowrap',
        Icon ? 'pr-2.5 pl-2' : 'px-3',
        toneClasses[tone],
        className,
      )}
    >
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Essay status (Figma "Status pill"). Drafting uses ink text on marigold tint. */
export function EssayStatusChip({ status }: { status: 'not-started' | 'drafting' | 'complete' }) {
  if (status === 'complete') return <StatusChip tone="green">Complete</StatusChip>;
  if (status === 'drafting')
    return <StatusChip className="bg-marigold-tint text-ink">Drafting</StatusChip>;
  return <StatusChip>Not started</StatusChip>;
}

/** A tag chip that toggles on click (Figma "Tag toggle"). */
export function TagToggle({
  pressed,
  onToggle,
  children,
}: {
  pressed: boolean;
  onToggle: (next: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onToggle(!pressed)}
      className={cn(
        'inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-14 transition-colors',
        pressed
          ? 'border-[1.5px] border-teal bg-teal-tint font-semibold text-teal-dark'
          : 'border border-edge bg-white text-muted-strong hover:bg-subtle',
      )}
    >
      {pressed && <IconCheck size={16} />}
      {children}
    </button>
  );
}

/** A school that writes its own essay instead of the main one: shown, not clickable. */
export function OwnApplicationChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-dashed border-border bg-paper px-3 text-muted">
      <span className="text-14">{children}</span>
      <span className="text-12">own application</span>
    </span>
  );
}

const limitTone: Record<WordLimitStatus['kind'], { tone: ChipTone; icon: IconComponent }> = {
  fits: { tone: 'green', icon: IconCheckCircle },
  room: { tone: 'marigold', icon: IconClock },
  cut: { tone: 'terracotta', icon: IconAlertCircle },
};

/** Fits / Room for N / Cut N, from a word count and a limit (Figma "Limit chip"). */
export function WordLimitChip(
  props: { count: number; limit: number } | { status: WordLimitStatus },
) {
  const status = 'status' in props ? props.status : wordLimitStatus(props.count, props.limit);
  const { tone, icon } = limitTone[status.kind];
  return (
    <StatusChip tone={tone} icon={icon}>
      {wordLimitLabel(status)}
    </StatusChip>
  );
}
