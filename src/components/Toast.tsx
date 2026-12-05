// Written with Claude Code
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { TOAST_FADE_MS, TOAST_MS, useToastStore, type ToastItem } from './toastStore';

function Toast({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const ms = item.durationMs ?? TOAST_MS;
    const fade = window.setTimeout(() => setLeaving(true), ms);
    const remove = window.setTimeout(() => dismiss(item.id), ms + TOAST_FADE_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(remove);
    };
  }, [item.id, item.durationMs, dismiss]);

  const act = (fn: () => void) => () => {
    fn();
    dismiss(item.id);
  };

  // Figma "Toast v5": ink background, 16 × 12 px padding, 16 px gap, underlined Undo.
  // Actions keep a 44 px hit area with negative margins so the pill stays compact.
  const actionClass =
    '-my-3 h-hit rounded-md px-1 font-semibold text-white underline underline-offset-2';
  return (
    <div
      className={cn(
        'pointer-events-auto flex animate-toast-in items-center gap-4 rounded-lg bg-ink px-4 py-3 text-14 text-white shadow-[0_8px_12px_rgb(43_36_32/0.18)] transition-opacity',
        leaving && 'opacity-0',
      )}
      style={{ transitionDuration: `${TOAST_FADE_MS}ms` }}
    >
      <span>{item.message}</span>
      {item.onUndo && (
        <button type="button" onClick={act(item.onUndo)} className={actionClass}>
          Undo
        </button>
      )}
      {item.action && (
        <button type="button" onClick={act(item.action.onClick)} className={actionClass}>
          {item.action.label}
        </button>
      )}
    </div>
  );
}

/**
 * Renders the current toast above the bottom action bar. Mount once in the app.
 * Centered on the page area: right of the sidebar when there is one.
 */
export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-0 bottom-24 left-0 z-50 flex flex-col items-center gap-2 [body:has(aside[aria-label=Sidebar])_&]:left-sidebar"
    >
      {toasts.map((t) => (
        <Toast key={t.id} item={t} />
      ))}
    </div>
  );
}
