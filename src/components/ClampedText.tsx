// Written with Claude Code
// Prompt text shown in two lines with "Show more" to expand it in full;
// hovering shows the whole text too (BUILD_GUIDE section 15).
import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

export function ClampedText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    // Without layout (tests) fall back to the text's length.
    setOverflows(el.clientHeight > 0 ? el.scrollHeight > el.clientHeight + 1 : text.length > 100);
  }, [text, open]);
  return (
    <div className={className}>
      <p ref={ref} title={text} className={cn(!open && 'line-clamp-2')}>
        {text}
      </p>
      {(overflows || open) && (
        <button
          type="button"
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(!open);
          }}
          className="mt-0.5 text-12 font-semibold text-teal hover:text-teal-dark hover:underline"
        >
          {open ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  );
}
