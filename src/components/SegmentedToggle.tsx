// Written with Claude Code
import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Two or more mutually exclusive views, for example By essay / By school
 * (Figma "Segmented control"). `fill` stretches it to full width, as in the
 * story "Paste a full essay / Just an idea" switch (Figma "Story input").
 */
export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  label,
  fill = false,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name for the group. */
  label: string;
  fill?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + options.length) % options.length;
    onChange(options[next]!.value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'gap-0.5 bg-subtle p-[3px]',
        fill ? 'flex w-full rounded-[10px]' : 'inline-flex rounded-lg',
      )}
    >
      {options.map((opt, i) => {
        const checked = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'text-14 transition-colors',
              fill ? 'h-9 flex-1 rounded-lg' : 'h-[38px] rounded-md px-3.5',
              checked
                ? fill
                  ? 'border border-border bg-white font-semibold text-teal-dark'
                  : 'bg-white font-semibold text-teal shadow-[0_1px_2px_rgb(43_36_32/0.08)]'
                : 'text-muted-strong hover:text-ink',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
