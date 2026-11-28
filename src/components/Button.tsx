// Written with Claude Code
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary';
/** Forces a visual state for the /styles page. Real buttons use CSS states. */
export type ButtonDemoState = 'hover' | 'pressed';

// Figma "Button v5": 48 px tall, 20 px side padding, 8 px radius, Inter 14 Semi Bold.
const base =
  'inline-flex h-12 select-none items-center justify-center gap-2 rounded-lg px-5 text-14 font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed';

// Class names are written out in full so Tailwind can find them.
const styles: Record<
  ButtonVariant,
  { rest: string; hover: string; pressed: string; disabled: string }
> = {
  primary: {
    rest: 'bg-teal text-white enabled:hover:bg-teal-dark enabled:active:bg-teal-pressed',
    hover: 'bg-teal-dark',
    pressed: 'bg-teal-pressed',
    disabled: 'disabled:bg-disabled disabled:text-muted-strong',
  },
  secondary: {
    rest: 'border border-border bg-white text-teal enabled:hover:bg-subtle enabled:hover:text-teal-dark enabled:active:border-teal enabled:active:bg-teal-tint enabled:active:text-teal-dark',
    hover: 'bg-subtle text-teal-dark',
    pressed: 'border-teal bg-teal-tint text-teal-dark',
    // Figma uses #A39586 text here; muted keeps it at WCAG AA.
    disabled: 'disabled:border-disabled disabled:bg-white disabled:text-muted',
  },
};

function buttonClasses(variant: ButtonVariant = 'primary', demoState?: ButtonDemoState) {
  const s = styles[variant];
  return cn(
    base,
    s.rest,
    s.disabled,
    demoState === 'hover' && s.hover,
    demoState === 'pressed' && s.pressed,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  demoState?: ButtonDemoState;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', demoState, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonClasses(variant, demoState), className)}
      {...rest}
    />
  );
});
