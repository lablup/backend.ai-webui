/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import EditableSessionName from './EditableSessionName';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useFragment: () => ({
    id: 'session-node-id',
    row_id: '11111111-2222-3333-4444-555555555555',
    name: 'my-session',
    priority: 10,
    user_id: 'user-id',
    status: 'RUNNING',
    project_id: 'project-id',
  }),
  useRelayEnvironment: () => ({}),
}));

vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: () => ({ rename: vi.fn() }),
}));
vi.mock('../../hooks/backendai', () => ({
  useCurrentUserInfo: () => [{ uuid: 'user-id' }],
}));
vi.mock('../../hooks/useValidateSessionName', () => ({
  useValidateSessionName: () => [],
}));
vi.mock('../../hooks/reactQueryAlias', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/reactQueryAlias')>()),
  useTanMutation: () => ({ isPending: false, mutate: vi.fn() }),
}));

describe('EditableSessionName copy over plain HTTP', () => {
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
    // Plain HTTP: the browser offers no `navigator.clipboard`.
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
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

  it('copies the session name and then shows the check mark', async () => {
    render(<EditableSessionName sessionFrgmt={{} as never} level={3} />);
    const button = screen.getByRole('button', {
      name: 'sourceCodeViewer.Copy',
    });

    await userEvent.click(button);

    expect(copied).toEqual([['text/plain', 'my-session']]);
    expect(button.querySelector('.lucide-check')).toBeInTheDocument();
  });

  it('keeps the copy icon when the browser refuses the copy', async () => {
    execCommand.mockReturnValue(false);
    render(<EditableSessionName sessionFrgmt={{} as never} level={3} />);
    const button = screen.getByRole('button', {
      name: 'sourceCodeViewer.Copy',
    });

    await userEvent.click(button);

    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(button.querySelector('.lucide-check')).not.toBeInTheDocument();
    expect(button.querySelector('.lucide-copy')).toBeInTheDocument();
  });
});
