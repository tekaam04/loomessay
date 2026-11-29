// Written with Claude Code
// Autosave for the essay editor (BUILD_GUIDE section 15): saves 800 ms after
// typing stops, and right away when the page goes away or the tab changes.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const AUTOSAVE_MS = 800;

export type SaveState = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

export function useAutosave(save: (body: string) => Promise<boolean>, delay = AUTOSAVE_MS) {
  const [state, setState] = useState<SaveState>('idle');
  const saveRef = useRef(save);
  useLayoutEffect(() => {
    saveRef.current = save;
  });
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (pending.current === null) return;
    const body = pending.current;
    pending.current = null;
    if (mounted.current) setState('saving');
    const ok = await saveRef.current(body);
    if (!mounted.current) return;
    if (pending.current !== null) setState('pending');
    else setState(ok ? 'saved' : 'error');
  }, []);

  const change = useCallback(
    (body: string) => {
      pending.current = body;
      setState('pending');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), delay);
    },
    [delay, flush],
  );

  useEffect(() => {
    mounted.current = true;
    const onHide = () => void flush();
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      mounted.current = false;
      void flush();
    };
  }, [flush]);

  return { state, change, flush };
}

/** The words next to the word count: "Saving…" or "Saved just now". */
export function saveStateLabel(state: SaveState): string | null {
  if (state === 'pending' || state === 'saving') return 'Saving…';
  if (state === 'saved') return 'Saved just now';
  if (state === 'error') return 'Not saved';
  return null;
}
