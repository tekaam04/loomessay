// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { insertAt } from './paste';

describe('clean paste', () => {
  it('drops formatting by using plain text, keeps paragraphs and normalizes line breaks', () => {
    const fromDocs = 'First paragraph.\r\n\r\nSecond paragraph.​\r\n';
    expect(insertAt('', 0, 0, fromDocs).value).toBe('First paragraph.\n\nSecond paragraph.');
  });

  it('turns single line breaks into paragraphs when Docs drops the blank lines', () => {
    expect(insertAt('', 0, 0, 'One.\nTwo.').value).toBe('One.\n\nTwo.');
  });

  it('goes in at the cursor, replacing a selection, and puts the cursor after it', () => {
    const r = insertAt('Hello world', 6, 11, 'there\r\n');
    expect(r).toEqual({ value: 'Hello there', inserted: 'there', caret: 11 });
    const mid = insertAt('ab', 1, 1, 'X');
    expect(mid).toEqual({ value: 'aXb', inserted: 'X', caret: 2 });
  });

  it('keeps the break a paste starts or ends with so it does not run into the text around it', () => {
    expect(insertAt('Last line.', 10, 10, '\r\n\r\nNew paragraph.').value).toBe(
      'Last line.\n\nNew paragraph.',
    );
    expect(insertAt('ab', 1, 1, ' x ').value).toBe('a x b');
    // At a space already, nothing extra is added.
    expect(insertAt('a b', 2, 2, '\n\nx').value).toBe('a xb');
  });
});
