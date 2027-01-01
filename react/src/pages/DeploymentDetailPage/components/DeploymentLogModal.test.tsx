/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Which lines the deployment log dialog reads, and how it names their replica.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentLogModalTestQuery } from '../../../__generated__/DeploymentLogModalTestQuery.graphql';
import type { SessionLogLine } from '../../../components/ComputeSessionNodeItems/fetchSessionLogs';
import DeploymentLogModal from './DeploymentLogModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { Environment, Network, RecordSource, Store } from 'relay-runtime';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const getLogs = vi.fn();
vi.mock(
  '../../../components/ComputeSessionNodeItems/fetchSessionLogs',
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import('../../../components/ComputeSessionNodeItems/fetchSessionLogs')
    >()),
    fetchSessionLogs: (...args: Array<unknown>) => getLogs(...args),
  }),
);

const downloadBlob = vi.fn();
vi.mock('../../../helper/csv-util', () => ({
  downloadBlob: (...args: Array<unknown>) => downloadBlob(...args),
}));

vi.mock('../../../components/AutoUpdateFetchKeyButton', () => ({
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

vi.mock('@melloware/react-logviewer', () => ({
  LazyLog: ({ text }: { text: string }) => (
    <pre data-testid="log-body">{text}</pre>
  ),
}));

const DEPLOYMENT_ID = 'dddddddd-0000-0000-0000-000000000000';
const SESSION_A = 'aaaaaaaa-0000-0000-0000-00000000000a';
const SESSION_B = 'bbbbbbbb-0000-0000-0000-00000000000b';
const SESSION_OLD = 'cccccccc-0000-0000-0000-00000000000c';
const NAME_A = 'replica-11111111-2222-3333-4444-555555aaaaaa';
const NAME_B = 'replica-11111111-2222-3333-4444-555555bbbbbb';
const LABEL_A = 'replica-…aaaaaa';
const LABEL_B = 'replica-…bbbbbb';

const replica = (
  sessionId: string,
  name: string | null,
  kernelIds: Array<string>,
) => ({
  id: `replica-${sessionId}`,
  sessionId,
  createdAt: '2027-01-02T00:00:00Z',
  session:
    name === null
      ? null
      : {
          id: `session-${sessionId}`,
          name,
          kernels: { items: kernelIds.map((fieldId) => ({ fieldId })) },
        },
});
type ReplicaRow = ReturnType<typeof replica>;

const line = (
  sessionId: string,
  body: string,
  second: number,
): SessionLogLine => ({
  time: `2027-01-02T03:04:0${second}.000Z`,
  sessionId,
  kernelId: 'kernel',
  stream: 'STDOUT',
  body,
  cursor: null,
});
const shown = (second: number) =>
  dayjs(`2027-01-02T03:04:0${second}.000Z`).format('YYYY-MM-DD HH:mm:ss.SSS');
/** The server answers newest first. */
const page = (...lines: Array<SessionLogLine>) => ({
  lines,
  hasNextPage: false,
});

/** The replica reads asked for, and what answers them. */
let newest: Array<ReplicaRow> = [];
let older: Array<ReplicaRow> = [];
const replicaReads: Array<{ sessionIds: Array<string> | null }> = [];
let failedLookUps = 0;

const network = Network.create((request, variables) => {
  if (request.name === 'DeploymentLogModalTestQuery') {
    return {
      data: {
        deployment: {
          id: 'deployment-node',
          entityId: DEPLOYMENT_ID,
          name: 'my-deployment',
          terminatedAt: null,
        },
      },
    };
  }
  const sessionIds: Array<string> | null =
    variables.filter?.sessionId.in ?? null;
  replicaReads.push({ sessionIds });
  if (sessionIds && failedLookUps > 0) {
    failedLookUps -= 1;
    throw new Error('unavailable');
  }
  return {
    data: {
      deployment: {
        id: 'deployment-node',
        terminatedAt: null,
        replicas: {
          items: sessionIds
            ? older.filter((item) => sessionIds.includes(item.sessionId))
            : newest,
        },
      },
    },
  };
});

const Harness = () => {
  const data = useLazyLoadQuery<DeploymentLogModalTestQuery>(
    graphql`
      query DeploymentLogModalTestQuery {
        deployment(id: "deployment") {
          ...DeploymentLogModal_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <DeploymentLogModal open deploymentFrgmt={data.deployment} />
  ) : null;
};

const renderModal = () =>
  render(
    <RelayEnvironmentProvider
      environment={
        new Environment({ network, store: new Store(new RecordSource()) })
      }
    >
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );

const body = () => screen.getByTestId('log-body');
const pick = async (label: string) => {
  await userEvent.click(
    // The accessible name ends with the picked value.
    screen.getByRole('button', { name: /^deployment\.Replica / }),
  );
  await userEvent.click(await screen.findByRole('option', { name: label }));
};

afterEach(() => {
  vi.clearAllMocks();
  newest = [];
  older = [];
  replicaReads.length = 0;
  failedLookUps = 0;
});

describe('DeploymentLogModal', () => {
  it('reads every replica in the scope of the deployment and names each line', async () => {
    newest = [
      replica(SESSION_A, NAME_A, ['kernel-a']),
      replica(SESSION_B, NAME_B, ['kernel-b']),
    ];
    getLogs.mockResolvedValue(
      page(line(SESSION_B, 'second', 2), line(SESSION_A, 'first', 1)),
    );
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${LABEL_A}] first\n${shown(2)} [${LABEL_B}] second`,
      ),
    );
    expect(getLogs.mock.calls[0][1]).toEqual({
      scope: { deploymentId: DEPLOYMENT_ID },
      order: 'NEWEST_FIRST',
      first: 500,
    });
    expect(
      screen.getByText('deployment.MigratedReplicaLogsHint'),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'button.Download' }),
    );
    const blob: Blob = downloadBlob.mock.calls[0][0];
    await expect(blob.text()).resolves.toBe(
      `2027-01-02T03:04:01.000Z [${LABEL_A}] first\n2027-01-02T03:04:02.000Z [${LABEL_B}] second`,
    );
  });

  it('reads all the kernels of the picked replica, sorted', async () => {
    newest = [
      replica(SESSION_A, NAME_A, ['kernel-2', 'kernel-1']),
      replica(SESSION_B, NAME_B, ['kernel-b']),
    ];
    getLogs.mockResolvedValue(page(line(SESSION_A, 'a', 1)));
    renderModal();
    await waitFor(() => expect(body().textContent).toContain(LABEL_A));

    await pick(LABEL_A);

    await waitFor(() =>
      expect(getLogs.mock.lastCall?.[1]).toEqual({
        scope: { deploymentId: DEPLOYMENT_ID },
        kernelIds: ['kernel-1', 'kernel-2'],
        order: 'NEWEST_FIRST',
        first: 500,
      }),
    );
  });

  it('starts over on refresh only when the kernels of the pick changed', async () => {
    newest = [replica(SESSION_A, NAME_A, ['kernel-1', 'kernel-2'])];
    getLogs.mockResolvedValue(page(line(SESSION_A, 'a', 1)));
    renderModal();
    await waitFor(() => expect(body().textContent).toContain(LABEL_A));
    await pick(LABEL_A);
    await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(2));

    newest = [replica(SESSION_A, NAME_A, ['kernel-2', 'kernel-1'])];
    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(3));
    // Reads on from the newest line.
    expect(getLogs.mock.calls[2][1]).toMatchObject({ order: 'OLDEST_FIRST' });

    newest = [replica(SESSION_A, NAME_A, ['kernel-1', 'kernel-3'])];
    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() =>
      expect(getLogs.mock.lastCall?.[1]).toMatchObject({
        kernelIds: ['kernel-1', 'kernel-3'],
        order: 'NEWEST_FIRST',
      }),
    );
  });

  it('reads nothing for a picked replica with no kernel', async () => {
    newest = [
      replica(SESSION_A, NAME_A, ['kernel-a']),
      replica(SESSION_B, NAME_B, []),
    ];
    getLogs.mockResolvedValue(page(line(SESSION_A, 'of a', 1)));
    renderModal();
    await waitFor(() => expect(body().textContent).toContain('of a'));

    await pick(LABEL_B);

    expect(
      await screen.findByText('deployment.ReplicaHasNoContainerLogs'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('log-body')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() => expect(replicaReads.length).toBeGreaterThan(1));
    expect(getLogs).toHaveBeenCalledTimes(1);
  });

  it('looks up a session outside the list once, and shows the id of one not found', async () => {
    newest = [replica(SESSION_A, NAME_A, ['kernel-a'])];
    older = [replica(SESSION_B, NAME_B, ['kernel-b'])];
    getLogs.mockResolvedValueOnce(
      page(
        line(SESSION_OLD, 'gone', 3),
        line(SESSION_B, 'older', 2),
        line(SESSION_A, 'new', 1),
      ),
    );
    getLogs.mockResolvedValue(page(line(SESSION_OLD, 'gone again', 4)));
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${LABEL_A}] new\n${shown(2)} [${LABEL_B}] older\n${shown(3)} [cccccccc] gone`,
      ),
    );
    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() => expect(body().textContent).toContain('gone again'));

    expect(replicaReads.filter((read) => read.sessionIds)).toEqual([
      { sessionIds: [SESSION_OLD, SESSION_B].toSorted() },
    ]);
  });

  it('looks up a failed session again on the next refresh only', async () => {
    newest = [replica(SESSION_A, NAME_A, ['kernel-a'])];
    older = [replica(SESSION_B, NAME_B, ['kernel-b'])];
    failedLookUps = 1;
    getLogs.mockResolvedValueOnce(page(line(SESSION_B, 'older', 1)));
    getLogs.mockResolvedValue(page());
    renderModal();

    await waitFor(() => expect(replicaReads).toHaveLength(2));
    await waitFor(() => expect(body().textContent).toContain('[bbbbbbbb]'));
    expect(replicaReads).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));

    await waitFor(() => expect(body().textContent).toContain(`[${LABEL_B}]`));
    expect(replicaReads.filter((read) => read.sessionIds)).toHaveLength(2);
  });

  it('tells apart replicas whose shortened names are the same', async () => {
    newest = [
      replica(SESSION_A, NAME_A, ['kernel-a']),
      replica(SESSION_B, NAME_A, ['kernel-b']),
    ];
    getLogs.mockResolvedValue(
      page(line(SESSION_B, 'b', 2), line(SESSION_A, 'a', 1)),
    );
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${LABEL_A} (00000a)] a\n${shown(2)} [${LABEL_A} (00000b)] b`,
      ),
    );
  });

  it('says there are no logs when no container wrote any', async () => {
    getLogs.mockResolvedValue(page());
    renderModal();

    expect(
      await screen.findByText('kernel.NoContainerLogs'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('log-body')).not.toBeInTheDocument();
  });

  it('names the deployment when the logs may not be read', async () => {
    getLogs.mockRejectedValue(
      Object.assign(new Error('No data returned for operation'), {
        source: {
          errors: [{ extensions: { code: 'deployment_read_forbidden' } }],
        },
      }),
    );
    renderModal();

    expect(
      await screen.findByText('deployment.NoPermissionToReadLogs'),
    ).toBeInTheDocument();
  });
});
