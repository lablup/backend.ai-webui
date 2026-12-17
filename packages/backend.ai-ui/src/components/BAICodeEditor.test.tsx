/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAICodeEditor from './BAICodeEditor';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const typeInto = (editor: HTMLElement, text: string) => {
  editor.textContent = text;
  const range = document.createRange();
  range.setStart(editor.firstChild ?? editor, text.length);
  document.getSelection()?.removeAllRanges();
  document.getSelection()?.addRange(range);
  fireEvent.input(editor);
};

describe('BAICodeEditor', () => {
  it('keeps what is typed when no value is given', () => {
    const onChange = vi.fn();
    render(<BAICodeEditor label="Query" editable onChange={onChange} />);
    const editor = screen.getByRole('textbox', { name: 'Query' });
    typeInto(editor, 'ab');
    expect(onChange).toHaveBeenLastCalledWith('ab');
    expect(editor.textContent).toBe('ab');
  });

  it('shows the value it is given and reports edits to the caller', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <BAICodeEditor label="Query" editable value="x" onChange={onChange} />,
    );
    const editor = screen.getByRole('textbox', { name: 'Query' });
    expect(editor.textContent).toBe('x');
    typeInto(editor, 'xy');
    expect(onChange).toHaveBeenLastCalledWith('xy');
    rerender(
      <BAICodeEditor label="Query" editable value="z" onChange={onChange} />,
    );
    expect(editor.textContent).toBe('z');
  });

  it("runs the caller's key handlers next to its own", async () => {
    const onKeyDownCapture = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <BAICodeEditor
        label="Query"
        editable
        onKeyDownCapture={onKeyDownCapture}
        onKeyDown={onKeyDown}
      />,
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Query' }));
    await userEvent.keyboard('a');
    expect(onKeyDownCapture).toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalled();
  });

  it('leaves a key the caller prevented to the caller', async () => {
    const onChange = vi.fn();
    render(
      <BAICodeEditor
        label="Query"
        editable
        value="run()"
        onChange={onChange}
        onKeyDownCapture={(event) => {
          if (event.key === 'Enter' && event.metaKey) event.preventDefault();
        }}
      />,
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Query' }));
    await userEvent.keyboard('{Meta>}{Enter}{/Meta}');
    expect(onChange).not.toHaveBeenCalled();
  });
});
