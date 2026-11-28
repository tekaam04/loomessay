// Written with Claude Code
import { useEffect } from 'react';

/** Sets <title> to "{title} | Loom" (BUILD_GUIDE section 5: no middle dots). */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Loom`;
  }, [title]);
}
