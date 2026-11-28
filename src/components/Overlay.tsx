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
}

export function Overlay({
  open,
  onClose,
  title,
  children,
  footer,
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
            ? 'max-h-full w-full max-w-lg rounded-card'
            : 'h-full w-[440px] max-w-full border-l border-border',
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-border py-2 pr-2 pl-6">
          <h2 id={titleId} className="font-serif text-title-sm font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-hit items-center justify-center rounded-lg text-muted-strong hover:bg-subtle hover:text-ink"
          >
            <IconClose size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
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
