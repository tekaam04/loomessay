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
  action,
}: {
  mode: StepMode;
  status?: ReactNode;
  action: { label: string; onClick: () => void; disabled?: boolean };
}) {
  const navigate = useNavigate();
  return (
    <BottomBar status={status}>
      {mode === 'setup' ? (
        <Button onClick={action.onClick} disabled={action.disabled}>
          {action.label}
        </Button>
      ) : (
        <Button onClick={() => navigate('/home')}>Done</Button>
      )}
    </BottomBar>
  );
}
