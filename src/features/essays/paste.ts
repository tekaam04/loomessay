// Written with Claude Code
// Clean pasting into any draft (BUILD_GUIDE section 15, from user testing):
// Cmd+V / Ctrl+V uses only the text/plain clipboard data, so all formatting
// is dropped, line breaks are normalized and paragraphs stay. The text goes
// in at the cursor (replacing any selection) like normal typing.
import type { ClipboardEvent } from 'react';
import { cleanPastedText } from '@/lib/wordCount';

/** A paste of more than this many words shows the counts toast. */
export const PASTE_TOAST_WORDS = 30;
export const PASTE_TOAST_MS = 6000;

export interface PasteResult {
  /** The whole text after the paste. */
  value: string;
  /** The cleaned text that went in. */
  inserted: string;
  /** Cursor position right after it. */
  caret: number;
}

/** The break a paste began or ended with: a paragraph, a space, or nothing. */
const edgeBreak = (edge: string) => (/\n/.test(edge) ? '\n\n' : edge ? ' ' : '');

/**
 * Puts cleaned text between `start` and `end` of `value`. Cleaning trims the
 * pasted text, so a paragraph break or space it began or ended with is put
 * back where it would otherwise run into the words next to it.
 */
export function insertAt(value: string, start: number, end: number, pasted: string): PasteResult {
  const plain = pasted.replace(/\r\n?/g, '\n');
  const lead = start > 0 && !/\s/.test(value[start - 1]!) ? edgeBreak(/^\s*/.exec(plain)![0]) : '';
  const trail =
    end < value.length && !/\s/.test(value[end]!) ? edgeBreak(/\s*$/.exec(plain)![0]) : '';
  const clean = cleanPastedText(plain);
  const inserted = clean ? lead + clean + trail : '';
  return {
    value: value.slice(0, start) + inserted + value.slice(end),
    inserted,
    caret: start + inserted.length,
  };
}

/**
 * Handles a paste event on a text area: stops the browser's own paste and
 * returns the cleaned result, or null when the clipboard has no plain text.
 */
export function cleanPaste(e: ClipboardEvent<HTMLTextAreaElement>): PasteResult | null {
  const plain = e.clipboardData.getData('text/plain');
  if (!plain) return null;
  e.preventDefault();
  const el = e.currentTarget;
  return insertAt(el.value, el.selectionStart, el.selectionEnd, plain);
}

/** Moves the cursor after React has put the new text in. */
export function placeCaret(el: HTMLTextAreaElement | null, caret: number) {
  requestAnimationFrame(() => {
    if (el && document.activeElement === el) el.setSelectionRange(caret, caret);
  });
}
