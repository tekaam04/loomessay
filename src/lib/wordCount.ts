// Written with Claude Code
// Word count that matches Google Docs (BUILD_GUIDE section 15):
// - trim, collapse whitespace, split on spaces;
// - hyphenated words ("well-known") and contractions ("didn't") are one word;
// - numbers count ("1,400", "6:00", "13th");
// - a dash or other punctuation standing alone ("—", "–", "-", "&") is not a word;
// - two words joined by an em or en dash with no spaces ("table—and") are two
//   words, as in Google Docs.

const DASHES = /[\u2013\u2014\u2015]/g; // en dash, em dash, horizontal bar
const HAS_WORD_CHAR = /[\p{L}\p{N}]/u;

export function wordCount(text: string): number {
  const trimmed = text.replace(DASHES, ' ').trim();
  if (!trimmed) return 0;
  let n = 0;
  for (const token of trimmed.split(/\s+/)) if (HAS_WORD_CHAR.test(token)) n++;
  return n;
}

/**
 * Cleans text pasted from Google Docs (the text/plain clipboard data):
 * Windows and old Mac line breaks become \n, non-breaking and other odd
 * spaces become plain spaces, trailing spaces go, and three or more line
 * breaks collapse to one blank line, so paragraphs stay paragraphs. Docs
 * often copies paragraphs with a single line break between them; when the
 * text has no blank lines at all, each line break becomes a paragraph break.
 */
export function cleanPastedText(text: string): string {
  const clean = text
    .replace(/\r\n?/g, '\n')
    .replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
    .replace(/[\u200b\ufeff]/g, '')
    .replace(/[\u2028\u2029]/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return clean.includes('\n\n') ? clean : clean.replace(/\n/g, '\n\n');
}
