/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { TerminateSessionModalFragment$key } from '../../__generated__/TerminateSessionModalFragment.graphql';
import TerminateSessionModal from './TerminateSessionModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const { client, message, upsertNotification } = vi.hoisted(() => ({
  client: {
    _config: {
      accessKey: 'MY_ACCESS_KEY',
      endpoint: 'http://manager.test',
      connectionMode: 'SESSION',
      proxyURL: 'http://proxy.test/',
    },
    scalingGroup: { getWsproxyVersion: vi.fn() },
    destroy: vi.fn(),
  },
  message: { success: vi.fn(), warning: vi.fn() },
  upsertNotification: vi.fn(),
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

// The ref a test passes in is the fragment data itself.
vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useFragment: (_fragment: unknown, ref: unknown) => ref,
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => client,
}));

vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserRole: () => 'user',
}));

vi.mock('../../hooks/useBAINotification', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useBAINotification')>()),
  useSetBAINotification: () => ({ upsertNotification }),
}));

// Only feeds the button's spinner. The real one rejects a second promise the
// dialog drops, which Vitest reports as an unhandled rejection.
vi.mock('../../usePromiseTracker', () => ({
  usePromiseTracker: () => ({ pendingCount: 0, trackPromise: () => {} }),
}));

vi.mock('../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

const sessionOf = (name: string) => ({
  id: `global-${name}`,
  row_id: `row-${name}`,
  name,
  scaling_group: 'default',
  access_key: `OWNER_OF_${name}`,
  project_id: 'project-id',
  kernel_nodes: { edges: [] },
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const renderModal = (...names: Array<string>) => {
  const environment = createMockEnvironment();
  // Each session is read again once its deletion settled.
  names.forEach(() =>
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    ),
  );
  const onRequestClose = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <TerminateSessionModal
        open
        sessionsFrgmt={
          names.map(sessionOf) as unknown as TerminateSessionModalFragment$key
        }
        onRequestClose={onRequestClose}
      />
    </RelayEnvironmentProvider>,
  );
  return { onRequestClose };
};

const confirm = () =>
  userEvent.click(screen.getByRole('button', { name: 'session.Terminate' }));

describe('TerminateSessionModal', () => {
  const fetchMock = vi.fn<typeof fetch>();
  /** Leaves out the locale file i18next loads through the same `fetch`. */
  const proxyRequests = () =>
    fetchMock.mock.calls
      .map(([url]) => String(url))
      .filter((url) => url.startsWith(client._config.proxyURL));

  beforeEach(() => {
    client.scalingGroup.getWsproxyVersion.mockResolvedValue({
      wsproxy_version: 'v2',
    });
    client.destroy.mockResolvedValue({});
    fetchMock.mockImplementation(async () => json({}));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("releases the session's app proxy route, then deletes the session for its owner", async () => {
    const { onRequestClose } = renderModal('train');

    await confirm();

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(proxyRequests()).toEqual([
      'http://proxy.test/v2/proxy/MY_ACCESS_KEY/row-train',
      'http://proxy.test/v2/proxy/MY_ACCESS_KEY/row-train/delete',
    ]);
    expect(client.destroy).toHaveBeenCalledTimes(1);
    expect(client.destroy).toHaveBeenCalledWith(
      'row-train',
      'OWNER_OF_train',
      false,
    );
    expect(message.success).toHaveBeenCalledWith('session.SessionTerminated');
  });

  it('leaves the app proxy alone when it has no route for the session', async () => {
    fetchMock.mockImplementation(async () => json({ code: 404 }));
    const { onRequestClose } = renderModal('train');

    await confirm();

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(proxyRequests()).toEqual([
      'http://proxy.test/v2/proxy/MY_ACCESS_KEY/row-train',
    ]);
    expect(client.destroy).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      'cannot be reached',
      () => fetchMock.mockRejectedValue(new TypeError('Failed to fetch')),
    ],
    [
      'has no known version',
      () =>
        client.scalingGroup.getWsproxyVersion.mockRejectedValue(
          new Error('500'),
        ),
    ],
    [
      'refuses to hand out its token',
      () => {
        client.scalingGroup.getWsproxyVersion.mockResolvedValue({
          wsproxy_version: 'v1',
        });
        fetchMock.mockImplementation(async () => json({}, 403));
      },
    ],
  ])('deletes the session even when the app proxy %s', async (_, fail) => {
    fail();
    const { onRequestClose } = renderModal('train');

    await confirm();

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(client.destroy).toHaveBeenCalledTimes(1);
    expect(message.success).toHaveBeenCalledWith('session.SessionTerminated');
  });

  it('stops waiting for an app proxy version that never arrives and deletes the session', async () => {
    client.scalingGroup.getWsproxyVersion.mockReturnValue(
      new Promise(() => {}),
    );
    renderModal('train');
    const button = screen.getByRole('button', { name: 'session.Terminate' });
    vi.useFakeTimers();

    button.click();
    await vi.advanceTimersByTimeAsync(9_000);
    expect(client.destroy).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(2_000);
    expect(client.destroy).toHaveBeenCalledTimes(1);
  });

  it('forces the termination when the user asks for it', async () => {
    renderModal('train');

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'button.ForceTerminate' }),
    );
    expect(
      screen.getByText('session.ForceTerminateWarningMsg'),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'button.ForceTerminate' }),
    );

    await waitFor(() =>
      expect(client.destroy).toHaveBeenCalledWith(
        'row-train',
        'OWNER_OF_train',
        true,
      ),
    );
  });

  it('reports the session that failed and still terminates the others', async () => {
    client.destroy.mockImplementation(async (rowId: string) => {
      if (rowId === 'row-broken') {
        throw { title: 'Agent is lost', description: 'Try again later' };
      }
      return {};
    });
    const { onRequestClose } = renderModal('broken', 'train');
    expect(screen.getByText('2 sessions')).toBeInTheDocument();

    await confirm();

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(client.destroy.mock.calls.map(([rowId]) => rowId).sort()).toEqual([
      'row-broken',
      'row-train',
    ]);
    expect(upsertNotification).toHaveBeenCalledTimes(1);
    expect(upsertNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Agent is lost',
        description: 'Try again later',
      }),
    );
    expect(message.warning).toHaveBeenCalledWith(
      'session.SomeSessionsNotTerminated',
    );
    expect(message.success).not.toHaveBeenCalled();
  });

  it('deletes nothing when the user cancels', async () => {
    const { onRequestClose } = renderModal('train');

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));

    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onRequestClose).toHaveBeenCalledWith(false);
    expect(client.destroy).not.toHaveBeenCalled();
    expect(proxyRequests()).toEqual([]);
  });
});
