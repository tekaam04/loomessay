// Written with Claude Code
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { IconComponent } from './Icon';
import { cn } from '@/lib/cn';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconComponent | LucideIcon;
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  iconSize?: number;
}

/** An icon with a 44 × 44 px hit area (BUILD_GUIDE section 4). */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, iconSize = 20, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-hit shrink-0 items-center justify-center rounded-lg text-muted-strong hover:bg-subtle hover:text-ink disabled:cursor-not-allowed disabled:text-edge',
        className,
      )}
      {...rest}
    >
      <Icon size={iconSize} aria-hidden="true" />
    </button>
  );
});
