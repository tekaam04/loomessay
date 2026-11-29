// Written with Claude Code
// Pasting into the editor or the Paste from Google Docs box: only the
// text/plain clipboard data is used, so formatting is dropped and paragraphs stay.
import type { ClipboardEvent } from 'react';
import { cleanPastedText } from '@/lib/wordCount';

/** Inserts text/plain at the cursor (all formatting is dropped). */
export function insertPlainPaste(
  e: ClipboardEvent<HTMLTextAreaElement>,
  onText: (t: string) => void,
) {
  const plain = e.clipboardData.getData('text/plain');
  if (!plain) return;
  e.preventDefault();
  const el = e.currentTarget;
  const clean = cleanPastedText(plain);
  onText(el.value.slice(0, el.selectionStart) + clean + el.value.slice(el.selectionEnd));
}
