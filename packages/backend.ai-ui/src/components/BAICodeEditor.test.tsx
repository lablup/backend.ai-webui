/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAICodeEditor from './BAICodeEditor';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('BAICodeEditor', () => {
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
