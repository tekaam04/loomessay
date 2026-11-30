// Written with Claude Code
import { create } from 'zustand';

export const TOAST_MS = 4000;
export const TOAST_FADE_MS = 300;

export interface ToastItem {
  id: number;
  message: string;
  /** Shows an "Undo" button. Clicking it runs this and closes the toast. */
  onUndo?: () => void;
  /** Any other single action, for example "Retry" on a failed save. */
  action?: { label: string; onClick: () => void };
  /** How long it stays before fading (default TOAST_MS, 4 seconds). */
  durationMs?: number;
}

interface ToastState {
  toasts: ToastItem[];
  show: (toast: Omit<ToastItem, 'id'>) => number;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (toast) => {
    const id = nextId++;
    // Newest toast replaces older ones so Undo always refers to the last action.
    set({ toasts: [{ ...toast, id }] });
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Shorthand: toast('Penn prompt moved to Community.', { onUndo }) */
export const toast = (message: string, opts: Omit<ToastItem, 'id' | 'message'> = {}) =>
  useToastStore.getState().show({ message, ...opts });
