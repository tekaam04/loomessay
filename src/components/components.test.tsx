// Written with Claude Code
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Button,
  Dialog,
  SegmentedToggle,
  TagToggle,
  ToastViewport,
  WordLimitChip,
  toast,
  TOAST_FADE_MS,
  TOAST_MS,
} from '.';

describe('Button', () => {
  it('renders both variants and the disabled state', () => {
    render(
      <>
        <Button>Primary</Button>
        <Button variant="secondary" disabled>
          Secondary
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Primary' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Secondary' })).toBeDisabled();
  });
});

describe('Chips', () => {
  it('shows the three word limit states', () => {
    render(
      <>
        <WordLimitChip count={170} limit={200} />
        <WordLimitChip count={170} limit={250} />
        <WordLimitChip count={170} limit={150} />
      </>,
    );
    expect(screen.getByText('Fits')).toBeInTheDocument();
    expect(screen.getByText('Room for 80')).toBeInTheDocument();
    expect(screen.getByText('Cut 20')).toBeInTheDocument();
  });

  it('toggles a tag', async () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return (
        <TagToggle pressed={on} onToggle={setOn}>
          Family
        </TagToggle>
      );
    }
    render(<Harness />);
    const tag = screen.getByRole('button', { name: 'Family' });
    expect(tag).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(tag);
    expect(tag).toHaveAttribute('aria-pressed', 'true');
  });

  it('segmented toggle switches with click and arrow keys', async () => {
    function Harness() {
      const [v, setV] = useState<'essay' | 'school'>('essay');
      return (
        <SegmentedToggle
          label="Show"
          value={v}
          onChange={setV}
          options={[
            { value: 'essay', label: 'By essay' },
            { value: 'school', label: 'By school' },
          ]}
        />
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByRole('radio', { name: 'By school' }));
    expect(screen.getByRole('radio', { name: 'By school' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'By essay' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('runs Undo and fades after 4 seconds', () => {
    const undo = vi.fn();
    render(<ToastViewport />);
    act(() => {
      toast('Penn prompt moved to Community.', { onUndo: undo });
    });
    expect(screen.getByText('Penn prompt moved to Community.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledOnce();
    expect(screen.queryByText('Penn prompt moved to Community.')).not.toBeInTheDocument();

    act(() => {
      toast('Fixed. Penn now hears two different stories.');
    });
    act(() => vi.advanceTimersByTime(TOAST_MS - 10));
    expect(screen.getByText(/Fixed/)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(TOAST_FADE_MS + 20));
    expect(screen.queryByText(/Fixed/)).not.toBeInTheDocument();
  });
});

describe('Dialog', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Open</button>
        <Dialog open={open} onClose={() => setOpen(false)} title="Paste a list">
          <input aria-label="List" />
          <button>Add</button>
        </Dialog>
      </>
    );
  }

  it('traps focus, closes with Esc and returns focus to the opener', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'Paste a list' });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    // Tab cycles inside: Close -> List -> Add -> Close
    await user.tab();
    await user.tab();
    await user.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    fireEvent.mouseDown(screen.getByTestId('overlay-backdrop'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
