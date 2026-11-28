// Written with Claude Code
/** Join class names, skipping falsy values. */
export const cn = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ');
