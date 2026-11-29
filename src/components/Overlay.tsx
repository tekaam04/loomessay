// Written with Claude Code
// Shared modal mechanics for Dialog and SidePanel: portal, backdrop,
// focus trap, Esc and click-outside to close, focus returns to the opener.
import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { IconClose } from './Icon';
import { useFocusTrap } from './useFocusTrap';

export interface OverlayProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Buttons along the bottom (Save, Cancel...). */
  footer?: ReactNode;
  /** A text link ("Close") in place of the × button (Figma "Overlay / Add a story 1"). */
  closeLabel?: string;
  /**
   * Side panel width: 'thin' (440 px, default) or 'wide' (480 px, Add a story).
   * A centered dialog is 512 px, or 560 px when 'wide' (the essay group pop-up).
   */
  size?: 'thin' | 'wide';
}

export function Overlay({
  open,
  onClose,
  title,
  children,
  footer,
  closeLabel,
  size = 'thin',
  placement,
}: OverlayProps & { placement: 'center' | 'right' }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(ref, open, onClose);
  if (!open) return null;

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-40 flex bg-ink/40',
        placement === 'center' ? 'items-center justify-center p-6' : 'justify-end',
      )}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="overlay-backdrop"
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'flex flex-col bg-white shadow-xl outline-none',
          placement === 'center'
            ? cn('max-h-full w-full rounded-card', size === 'wide' ? 'max-w-[560px]' : 'max-w-lg')
            : cn(
                'h-full max-w-full border-l border-border',
                size === 'wide' ? 'w-[480px]' : 'w-[440px]',
              ),
        )}
      >
        <header
          className={cn(
            'flex items-center justify-between gap-4 py-2 pr-2',
            closeLabel ? 'pt-4 pl-7' : 'border-b border-border pl-6',
          )}
        >
          <h2 id={titleId} className="font-serif text-title-sm font-semibold">
            {title}
          </h2>
          {closeLabel ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-hit items-center px-3 text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
            >
              {closeLabel}
            </button>
          ) : (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="inline-flex size-hit items-center justify-center rounded-lg text-muted-strong hover:bg-subtle hover:text-ink"
            >
              <IconClose size={20} />
            </button>
          )}
        </header>
        <div className={cn('flex-1 overflow-y-auto', size === 'wide' ? 'px-7 py-6' : 'px-6 py-5')}>
          {children}
        </div>
        {footer && (
          <footer className="flex justify-end gap-3 border-t border-border px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

/** A centered dialog over the page. */
export const Dialog = (props: OverlayProps) => <Overlay {...props} placement="center" />;

/** A panel that slides over the right side of the page (Add a story). */
export const SidePanel = (props: OverlayProps) => <Overlay {...props} placement="right" />;
