/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * What the log dialog shows: the lines it read, or why there are none.
 */
import ContainerLogModal from './ContainerLogModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useFragment: () => ({
    id: 'session-node-id',
    entityId: '11111111-2222-3333-4444-555555555555',
    name: 'my-session',
    state: 'RUNNING',
    kernels: {
      items: [
        {
          fieldId: '01a08403-eacd-704d-9b18-068bc0fc7642',
          containerId: 'container-id',
          clusterIdx: 0,
          clusterRole: 'main',
          clusterHostname: 'main1',
        },
      ],
    },
  }),
  useRelayEnvironment: () => 'relay-environment',
  fetchQuery: () => ({ subscribe: () => {} }),
}));

const getLogs = vi.fn();
vi.mock('./fetchSessionLogs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./fetchSessionLogs')>()),
  fetchSessionLogs: (...args: Array<unknown>) => getLogs(...args),
}));

const downloadBlob = vi.fn();
vi.mock('../../helper/csv-util', () => ({
  downloadBlob: (...args: Array<unknown>) => downloadBlob(...args),
}));

const line = (body: string, time: string | null) => ({
  time,
  sessionId: '11111111-2222-3333-4444-555555555555',
  kernelId: '01a08403-eacd-704d-9b18-068bc0fc7642',
  replicaId: null,
  stream: 'STDOUT',
  body,
  cursor: null,
});
const page = (...lines: Array<ReturnType<typeof line>>) => ({
  lines,
  hasNextPage: false,
});

/** What Relay throws for a resolver error, which answers with null data. */
const resolverError = (code: string) =>
  Object.assign(new Error('No data returned for operation'), {
    source: { errors: [{ message: 'server said', extensions: { code } }] },
  });

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => ({ md: true }),
  // Picking in the real calendar is the control's own behaviour.
  BAIDateTimeRangeInput: ({
    isDisabled,
    onChange,
  }: {
    isDisabled?: boolean;
    onChange: (period: { start: string; end: string }) => void;
  }) => (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() =>
        onChange({ start: '2027-01-02T03:04', end: '2027-01-02T03:05' })
      }
    >
      period
    </button>
  ),
}));

vi.mock('../AutoUpdateFetchKeyButton', () => ({
  default: ({
    onChange,
  }: {
    onChange: (key: string, info: { isAuto: boolean }) => void;
  }) => (
    <button type="button" onClick={() => onChange('', { isAuto: false })}>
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
    getLogs.mockResolvedValue(page(line('hello from the container', null)));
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

  it('reads the newest lines of the selected kernel', async () => {
    getLogs.mockResolvedValue(page());
    renderModal();

    await waitFor(() => {
      expect(getLogs).toHaveBeenCalledWith('relay-environment', {
        scope: { sessionId: '11111111-2222-3333-4444-555555555555' },
        kernelIds: ['01a08403-eacd-704d-9b18-068bc0fc7642'],
        order: 'NEWEST_FIRST',
        first: 500,
      });
    });
  });

  it('shows the oldest line on top, and no time for a line without one', async () => {
    const time = '2027-01-02T03:04:05.123456789Z';
    getLogs.mockResolvedValue(
      page(line('newest', time), line('stored line', null)),
    );
    renderModal();

    await waitFor(() => {
      expect(screen.getByTestId('log-body').textContent).toBe(
        `stored line\n${dayjs(time).format('YYYY-MM-DD HH:mm:ss.SSS')} newest`,
      );
    });
  });

  it('downloads the loaded lines with the time the server gave', async () => {
    getLogs.mockResolvedValue(
      page(
        line('second', '2027-01-02T03:04:05.123456789Z'),
        line('first', null),
      ),
    );
    renderModal();
    await screen.findByTestId('log-body');

    await userEvent.click(
      screen.getByRole('button', { name: 'button.Download' }),
    );

    const blob: Blob = downloadBlob.mock.calls[0][0];
    await expect(blob.text()).resolves.toBe(
      'first\n2027-01-02T03:04:05.123456789Z second',
    );
  });

  it('says there are no logs instead of showing an empty viewer', async () => {
    getLogs.mockResolvedValue(page());
    renderModal();

    expect(
      await screen.findByText('kernel.NoContainerLogs'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('kernel.NoContainerLogsDescription'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('log-body')).not.toBeInTheDocument();
    expect(
      screen.queryByText('kernel.FailedToLoadContainerLogs'),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['session_read_forbidden', 'kernel.NoPermissionToReadLogs'],
    ['log-store_read_unavailable', 'kernel.LogStoreNotConfigured'],
    ['log-store_read_bad-gateway', 'kernel.LogStoreNotResponding'],
    ['session-log_read_too-many-requests', 'kernel.TooManyLogRequests'],
    ['session-log_read_bad-request', 'server said'],
  ])('explains %s', async (code, description) => {
    getLogs.mockRejectedValue(resolverError(code));
    renderModal();

    expect(await screen.findByText(description)).toBeInTheDocument();
    expect(
      screen.getByText('kernel.FailedToLoadContainerLogs'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('log-body')).not.toBeInTheDocument();
  });

  const TIME = '2027-01-02T03:04:05.123456789Z';
  const textInput = () =>
    screen.getByRole('textbox', { name: 'kernel.LogContainsText' });

  it('asks the server for the text on Enter only, and drops it when emptied', async () => {
    getLogs.mockResolvedValue(page(line('a', TIME)));
    renderModal();
    await screen.findByTestId('log-body');
    expect(
      screen.getByText('kernel.LogFilterOnServerHint'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('kernel.LogSearchInLoadedLinesHint'),
    ).toBeInTheDocument();

    await userEvent.type(textInput(), 'Error');
    expect(getLogs).toHaveBeenCalledTimes(1);

    await userEvent.type(textInput(), '{Enter}');
    await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(2));
    expect(getLogs.mock.calls[1][1]).toMatchObject({ contains: 'Error' });

    await userEvent.clear(textInput());
    await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(3));
    expect(getLogs.mock.calls[2][1]).not.toHaveProperty('contains');
  });

  it('asks the server for the stream and the period', async () => {
    getLogs.mockResolvedValue(page(line('a', TIME)));
    renderModal();
    await screen.findByTestId('log-body');

    await userEvent.click(screen.getByRole('radio', { name: 'stderr' }));
    await userEvent.click(screen.getByRole('button', { name: 'period' }));

    await waitFor(() =>
      expect(getLogs.mock.lastCall?.[1]).toMatchObject({
        stream: 'STDERR',
        since: dayjs('2027-01-02T03:04').toISOString(),
        until: dayjs('2027-01-02T03:05').endOf('minute').toISOString(),
      }),
    );
  });

  it('says nothing matches, and keeps the conditions on screen', async () => {
    getLogs.mockResolvedValueOnce(page(line('a', TIME)));
    getLogs.mockResolvedValue(page());
    renderModal();
    await screen.findByTestId('log-body');

    await userEvent.type(textInput(), 'nothing{Enter}');

    expect(
      await screen.findByText('kernel.NoMatchingContainerLogs'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('kernel.NoContainerLogs'),
    ).not.toBeInTheDocument();
    expect(textInput()).toHaveValue('nothing');
  });

  it('lets every condition narrow the read after a failed first one', async () => {
    getLogs.mockRejectedValue(serverError);
    renderModal();
    await screen.findByText('kernel.FailedToLoadContainerLogs');

    expect(textInput()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'period' })).toBeEnabled();
    const stderr = screen.getByRole('radio', { name: 'stderr' });
    expect(stderr).not.toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(stderr);
    await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(2));
    // Judged first, by a read with no condition.
    expect(getLogs.mock.calls[1][1]).toMatchObject({ first: 1 });
    expect(getLogs.mock.calls[1][1]).not.toHaveProperty('stream');
  });

  it('offers the text condition only for a stored log, with no match too', async () => {
    getLogs.mockResolvedValueOnce(page(line('stored', null)));
    getLogs.mockResolvedValue(page());
    renderModal();
    await screen.findByTestId('log-body');

    await userEvent.type(textInput(), 'nothing{Enter}');
    await screen.findByText('kernel.NoMatchingContainerLogs');

    expect(screen.getByRole('button', { name: 'period' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: 'stderr' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(
      screen.getByText(/kernel.StoredLogTextFilterOnly/),
    ).toBeInTheDocument();
  });
});
