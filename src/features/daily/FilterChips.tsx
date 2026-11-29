// Written with Claude Code
// Filter chips above lists (Figma "Essays overview", "Schools"): "All (6)",
// "Not started (4)"... The selected chip is teal; each is a toggle button.
import { cn } from '@/lib/cn';

export function FilterChips<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-9 rounded-lg border px-3 text-14',
            o.value === value
              ? 'border-teal bg-teal-tint font-semibold text-teal-dark'
              : 'border-border bg-white text-muted-strong hover:bg-subtle',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
