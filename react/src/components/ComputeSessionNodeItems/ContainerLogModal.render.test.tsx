/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * What the user sees when the container-log request fails.
 *
 * The manager returns a bare 500 for a kernel its agent no longer holds in
 * memory, and before this the viewer rendered an empty log body with nothing
 * said — indistinguishable from a session that genuinely logged nothing.
 */
import ContainerLogModal from './ContainerLogModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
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
    status: 'RUNNING',
    access_key: 'AKIATEST',
    kernel_nodes: {
      edges: [
        {
          node: {
            id: 'kernel-node-id',
            row_id: '01a08403-eacd-704d-9b18-068bc0fc7642',
            container_id: 'container-id',
            cluster_idx: 0,
            cluster_role: 'main',
            cluster_hostname: 'main1',
          },
        },
      ],
    },
  }),
}));

const getLogs = vi.fn();
vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: () => ({ get_logs: getLogs }),
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => ({ md: true }),
}));

vi.mock('../AutoUpdateFetchKeyButton', () => ({
  default: ({ onChange }: { onChange: () => void }) => (
    <button type="button" onClick={() => onChange()}>
      refresh
    </button>
  ),
}));

// The real viewer measures its container and paints through a virtualised
// list, neither of which jsdom provides.
vi.mock('@melloware/react-logviewer', () => ({
  LazyLog: ({ text }: { text: string }) => (
    <pre data-testid="log-body">{text}</pre>
  ),
  ScrollFollow: ({
    render: renderProp,
  }: {
    render: (props: { follow: boolean; onScroll: () => void }) => ReactElement;
  }) => renderProp({ follow: false, onScroll: () => {} }),
}));

/**
 * The exact object `Client._wrapWithPromise` throws for the manager's
 * `backendai_generic_internal-error` problem+json body.
 */
const serverError = {
  isError: true,
  type: 'https://api.backend.ai/probs/server-error',
  statusCode: 500,
  statusText: 'Internal Server Error',
  title: '500 Internal Server Error - ',
  message:
    'server responded failure: 500 Internal Server Error - Internal server error',
  description: 'Internal server error',
  error_code: 'backendai_generic_internal-error',
  traceback:
    'Traceback (most recent call last):\n  File "agent.py", line 3650, in get_logs\nKeyError: UUID(\'01a08403-eacd-704d-9b18-068bc0fc7642\')\n',
};

const renderModal = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <ContainerLogModal open sessionFrgmt={{} as never} />
    </QueryClientProvider>,
  );

afterEach(() => {
  vi.clearAllMocks();
});

describe('ContainerLogModal', () => {
  it('names the failure and shows the manager message when the log request fails', async () => {
    getLogs.mockRejectedValue(serverError);
    renderModal();

    await waitFor(() => {
      expect(
        screen.getByText('kernel.FailedToLoadContainerLogs'),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText(
        /Internal server error \(backendai_generic_internal-error\)/,
      ),
    ).toBeInTheDocument();
    // The traceback is operator noise and must not reach the dialog.
    expect(screen.queryByText(/Traceback/)).not.toBeInTheDocument();
  });

  it('keeps the alert on screen while the next refresh is in flight', async () => {
    // query-core blanks `error` at the start of every fetch for a query that
    // has never held data, which used to unmount the alert on each refresh.
    getLogs.mockRejectedValueOnce(serverError);
    getLogs.mockReturnValueOnce(new Promise(() => {}));
    renderModal();

    await waitFor(() => {
      expect(
        screen.getByText('kernel.FailedToLoadContainerLogs'),
      ).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() => {
      expect(getLogs).toHaveBeenCalledTimes(2);
    });
    expect(
      screen.getByText('kernel.FailedToLoadContainerLogs'),
    ).toBeInTheDocument();
  });

  it('shows no alert once logs arrive', async () => {
    getLogs.mockResolvedValue({ result: { logs: 'hello from the container' } });
    renderModal();

    await waitFor(() => {
      expect(screen.getByTestId('log-body')).toHaveTextContent(
        'hello from the container',
      );
    });
    expect(
      screen.queryByText('kernel.FailedToLoadContainerLogs'),
    ).not.toBeInTheDocument();
  });

  describe('session ID copy over plain HTTP', () => {
    const copied: [type: string, text: string][] = [];
    const execCommand = vi.fn();

    beforeEach(() => {
      copied.length = 0;
      getLogs.mockResolvedValue({ result: { logs: '' } });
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
    });

    it('copies the session ID and then shows the check mark', async () => {
      renderModal();
      const button = await screen.findByRole('button', {
        name: 'button.CopySomething',
      });

      await userEvent.click(button);

      expect(copied).toEqual([
        ['text/plain', '11111111-2222-3333-4444-555555555555'],
      ]);
      expect(button.querySelector('.lucide-check')).toBeInTheDocument();
    });

    it('keeps the copy icon when the browser refuses the copy', async () => {
      execCommand.mockReturnValue(false);
      renderModal();
      const button = await screen.findByRole('button', {
        name: 'button.CopySomething',
      });

      await userEvent.click(button);

      expect(execCommand).toHaveBeenCalledWith('copy');
      expect(button.querySelector('.lucide-check')).not.toBeInTheDocument();
    });
  });
});
