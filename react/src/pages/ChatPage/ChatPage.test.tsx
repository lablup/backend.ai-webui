/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { EditableChatTitle } from './ChatPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../components/Chat/ChatCard', () => ({ default: () => null }));

const startEditing = async (label: string) => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const { rerender } = render(
    <EditableChatTitle label={label} editable onChange={onChange} />,
  );
  await user.click(screen.getByRole('button'));
  return {
    user,
    onChange,
    input: screen.getByRole('textbox'),
    setLabel: (nextLabel: string) =>
      rerender(
        <EditableChatTitle label={nextLabel} editable onChange={onChange} />,
      ),
  };
};

describe('EditableChatTitle', () => {
  it('keeps the automatic title when an untouched editor closes after the first reply', async () => {
    const { user, onChange, input, setLabel } = await startEditing('Chat');
    expect(input).toHaveValue('Chat');

    setLabel('Review this file');
    await user.tab();

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('heading')).toHaveTextContent('Review this file');
  });

  it('does not rename a multi-line title when the editor closes untouched', async () => {
    const { user, onChange } = await startEditing('line 1\nline 2');

    await user.keyboard('{Enter}');

    expect(onChange).not.toHaveBeenCalled();
  });

  it('renames the chat to the typed title', async () => {
    const { user, onChange, input } = await startEditing('Chat');

    await user.clear(input);
    await user.type(input, ' My chat {Enter}');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('My chat');
  });

  it('saves the starting title when it is typed again after the first reply set another', async () => {
    const { user, onChange, input, setLabel } = await startEditing('Chat');

    setLabel('Review this file');
    await user.clear(input);
    await user.type(input, 'Chat{Enter}');

    expect(onChange).toHaveBeenCalledWith('Chat');
  });
});
