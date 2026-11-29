// Written with Claude Code
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomBar, Button } from '@/components';

export type StepMode = 'setup' | 'edit';

/**
 * Bottom bar for the four setup steps. During setup it shows the step's own
 * button; under Edit setup it shows one "Done" button back to Home.
 */
export function StepBar({
  mode,
  status,
  statusLeft,
  action,
}: {
  mode: StepMode;
  status?: ReactNode;
  statusLeft?: boolean;
  action: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
    /** Shown beside the button while it is disabled ("Place a story to finish"). */
    disabledNote?: string;
  };
}) {
  const navigate = useNavigate();
  return (
    <BottomBar status={status} statusLeft={statusLeft}>
      {mode === 'setup' ? (
        <>
          {action.disabled && action.disabledNote && (
            <span className="text-14 text-muted">{action.disabledNote}</span>
          )}
          <Button onClick={action.onClick} disabled={action.disabled}>
            {action.label}
          </Button>
        </>
      ) : (
        <Button onClick={() => navigate('/home')}>Done</Button>
      )}
    </BottomBar>
  );
}
