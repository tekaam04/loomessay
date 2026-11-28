// Written with Claude Code
import { useEffect } from 'react';

/** Sets <title> to "{title} · Loom". */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Loom`;
  }, [title]);
}
