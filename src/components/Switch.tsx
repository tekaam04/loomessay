// Written with Claude Code
// An on/off switch with its label (email reminders, "Warn me when..."). The whole
// row is the hit area (at least 44 px tall); state also shows as "On" / "Off" text.
import { useId } from 'react';
import { cn } from '@/lib/cn';

export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  const hintId = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={hint ? hintId : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-hit w-full items-center gap-3 rounded-lg text-left disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-6 w-10 shrink-0 rounded-full border transition-colors',
          checked ? 'border-teal bg-teal' : 'border-edge bg-subtle',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-[18px] rounded-full bg-white shadow-sm transition-[left]',
            checked ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </span>
      <span className="flex flex-1 flex-col">
        <span className="text-14 text-ink">{label}</span>
        {hint && (
          <span id={hintId} className="text-13 text-muted">
            {hint}
          </span>
        )}
      </span>
      <span className="text-13 font-semibold text-muted-strong">{checked ? 'On' : 'Off'}</span>
    </button>
  );
}
