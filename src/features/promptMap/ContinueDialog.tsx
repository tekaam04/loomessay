// Written with Claude Code
// Shown when a student clicks Continue to stories with prompts still open
// (BUILD_GUIDE section 11, "Leaving with prompts not grouped"): at most two
// lines on what is open, a reminder they can fix it later, Continue and Keep
// going (back to the map).
import { Button, Dialog } from '@/components';

export function ContinueDialog({
  open,
  lines,
  onContinue,
  onClose,
}: {
  open: boolean;
  /** From lib/openItems openPromptLines: at most two. */
  lines: string[];
  onContinue: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Continue to stories?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep going
          </Button>
          <Button onClick={onContinue} data-autofocus>
            Continue
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-1 text-14 text-ink">
        {lines.slice(0, 2).map((l) => (
          <p key={l}>{l}</p>
        ))}
        <p className="mt-2 text-muted">You can fix these later in Edit setup.</p>
      </div>
    </Dialog>
  );
}
