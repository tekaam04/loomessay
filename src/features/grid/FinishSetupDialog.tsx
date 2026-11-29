// Written with Claude Code
// Shown when a student clicks Finish setup with something still open
// (BUILD_GUIDE section 12, "Finishing setup"): at most two lines on what is
// open, a reminder they can fix it later, Finish setup and Keep going.
import { Button, Dialog } from '@/components';

export function FinishSetupDialog({
  open,
  lines,
  onFinish,
  onClose,
}: {
  open: boolean;
  /** From lib/openItems openItemsLines: at most two. */
  lines: string[];
  onFinish: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Finish setup?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep going
          </Button>
          <Button onClick={onFinish} data-autofocus>
            Finish setup
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-1 text-14 text-ink">
        {lines.slice(0, 2).map((l) => (
          <p key={l}>{l}</p>
        ))}
        <p className="mt-2 text-muted">You can fix these later in Stories by school.</p>
      </div>
    </Dialog>
  );
}
