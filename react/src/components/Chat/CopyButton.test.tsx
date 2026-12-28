/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import CopyButton from './CopyButton';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('CopyButton', () => {
  const copied: [type: string, text: string][] = [];
  const execCommand = vi.fn();

  beforeEach(() => {
    copied.length = 0;
    execCommand.mockImplementation(() => {
      // The browser fires `copy` on the selection; record what is written to it.
      const event = Object.assign(new Event('copy'), {
        clipboardData: {
          clearData: () => {},
          setData: (type: string, text: string) => copied.push([type, text]),
        },
      });
      document.getSelection()?.anchorNode?.dispatchEvent(event);
      return true;
    });
    vi.stubGlobal('prompt', vi.fn());
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'execCommand');
    vi.clearAllMocks();
  });

  it('copies plain text and then shows the check mark', async () => {
    render(<CopyButton copyable={{ text: 'an answer' }} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'sourceCodeViewer.Copy' }),
    );

    expect(copied).toEqual([['text/plain', 'an answer']]);
    expect(
      screen.getByRole('button', { name: 'sourceCodeViewer.Copied' }),
    ).toBeInTheDocument();
  });

  it('keeps the copy icon when the browser refuses the copy', async () => {
    execCommand.mockReturnValue(false);
    render(<CopyButton copyable={{ text: 'an answer' }} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'sourceCodeViewer.Copy' }),
    );

    expect(execCommand).toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'sourceCodeViewer.Copy' }),
    ).toBeInTheDocument();
  });
});
