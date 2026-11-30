// Written with Claude Code
// Paste a full essay / Just an idea (BUILD_GUIDE section 13): each side keeps
// its own text, switching never clears it, both are saved, and kind is the
// side showing when the story is saved.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StoryForm } from './StoryForm';
import type { StoryDraft } from './storyDraft';

describe('StoryForm essay / idea switch', () => {
  it('keeps both texts and saves the side showing as the kind', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn<(d: StoryDraft) => Promise<boolean>>().mockResolvedValue(true);
    render(<StoryForm initial={null} onSave={onSave} />);

    await user.type(screen.getByLabelText('Story name'), 'Shop ledger');
    await user.click(screen.getByRole('button', { name: 'Family' }));
    await user.type(
      screen.getByLabelText('Your essay'),
      'Every Saturday my uncle hands me the ledger.',
    );

    await user.click(screen.getByRole('radio', { name: 'Just an idea' }));
    expect(screen.getByLabelText('Your idea')).toHaveValue('');
    await user.type(screen.getByLabelText('Your idea'), 'Running the shop ledger.');

    // Back to the essay: nothing was cleared.
    await user.click(screen.getByRole('radio', { name: 'Paste a full essay' }));
    expect(screen.getByLabelText('Your essay')).toHaveValue(
      'Every Saturday my uncle hands me the ledger.',
    );
    await user.click(screen.getByRole('radio', { name: 'Just an idea' }));
    expect(screen.getByLabelText('Your idea')).toHaveValue('Running the shop ledger.');

    await user.click(screen.getByRole('button', { name: 'Save story' }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'idea',
        body: 'Every Saturday my uncle hands me the ledger.',
        idea: 'Running the shop ledger.',
      }),
    );
  });

  it('opens a saved story on its kind with both texts', async () => {
    const user = userEvent.setup();
    render(
      <StoryForm
        initial={{
          title: 'Pagume',
          kind: 'idea',
          body: 'A draft essay.',
          idea: 'The thirteenth month.',
          tags: ['Culture'],
          pictureKey: 'pagume',
          pictureUrl: null,
        }}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('Your idea')).toHaveValue('The thirteenth month.');
    await user.click(screen.getByRole('radio', { name: 'Paste a full essay' }));
    expect(screen.getByLabelText('Your essay')).toHaveValue('A draft essay.');
  });
});
