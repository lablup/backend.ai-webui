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

const REPLICA_A = 'a1111111-0000-0000-0000-00000000000a';
const REPLICA_B = 'b1111111-0000-0000-0000-00000000000b';
const REPLICA_OLD = 'c1111111-0000-0000-0000-00000000000c';
// Replicas that run without a session.
const BARE_A = 'e1111111-0000-0000-0000-00000000000e';
const BARE_B = 'f1111111-0000-0000-0000-00000000000f';
const BARE_LABEL_A = 'replica-…00000e';
const BARE_LABEL_B = 'replica-…00000f';

const replica = (
  fieldId: string,
  sessionId: string | null,
  name: string | null,
) => ({
  id: `replica-${fieldId}`,
  fieldId,
  sessionId,
  createdAt: '2027-01-02T00:00:00Z',
  session: name === null ? null : { id: `session-${sessionId}`, name },
});
type ReplicaRow = ReturnType<typeof replica>;
const bare = (fieldId: string) => replica(fieldId, null, null);

const line = (
  replicaId: string | null,
  sessionId: string | null,
  body: string,
  second: number,
): SessionLogLine => ({
  time: `2027-01-02T03:04:0${second}.000Z`,
  sessionId,
  kernelId: sessionId && 'kernel',
  replicaId,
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
const replicaReads: Array<{ replicaIds: Array<string> | null }> = [];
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
  const replicaIds: Array<string> | null = variables.filter?.fieldId.in ?? null;
  replicaReads.push({ replicaIds });
  if (replicaIds && failedLookUps > 0) {
    failedLookUps -= 1;
    throw new Error('unavailable');
  }
  return {
    data: {
      deployment: {
        id: 'deployment-node',
        terminatedAt: null,
        replicas: {
          items: replicaIds
            ? older.filter((item) => replicaIds.includes(item.fieldId))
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
      replica(REPLICA_A, SESSION_A, NAME_A),
      replica(REPLICA_B, SESSION_B, NAME_B),
    ];
    getLogs.mockResolvedValue(
      page(
        line(REPLICA_B, SESSION_B, 'second', 2),
        line(REPLICA_A, SESSION_A, 'first', 1),
      ),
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

  it('names each line of replicas that run without a session', async () => {
    newest = [bare(BARE_A), bare(BARE_B)];
    getLogs.mockResolvedValue(
      page(line(BARE_B, null, 'same', 1), line(BARE_A, null, 'same', 1)),
    );
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${BARE_LABEL_A}] same\n${shown(1)} [${BARE_LABEL_B}] same`,
      ),
    );
  });

  it('keeps both of two equal lines read on from the newest one', async () => {
    newest = [bare(BARE_A), bare(BARE_B)];
    getLogs.mockResolvedValueOnce(page(line(BARE_A, null, 'same', 1)));
    getLogs.mockResolvedValue(
      page(line(BARE_A, null, 'same', 1), line(BARE_B, null, 'same', 1)),
    );
    renderModal();
    await waitFor(() => expect(body().textContent).toContain(BARE_LABEL_A));

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${BARE_LABEL_A}] same\n${shown(1)} [${BARE_LABEL_B}] same`,
      ),
    );
  });

  it('shows replicas with and without a session in time order', async () => {
    newest = [replica(REPLICA_A, SESSION_A, NAME_A), bare(BARE_A)];
    getLogs.mockResolvedValue(
      page(
        line(REPLICA_A, SESSION_A, 'third', 3),
        line(BARE_A, null, 'second', 2),
        line(REPLICA_A, SESSION_A, 'first', 1),
      ),
    );
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${LABEL_A}] first\n${shown(2)} [${BARE_LABEL_A}] second\n${shown(3)} [${LABEL_A}] third`,
      ),
    );
  });

  it('says a line of no replica is of an unknown one', async () => {
    newest = [bare(BARE_A)];
    getLogs.mockResolvedValue(
      page(line(null, null, 'orphan', 2), line(BARE_A, null, 'a', 1)),
    );
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${BARE_LABEL_A}] a\n${shown(2)} [deployment.UnknownReplica] orphan`,
      ),
    );
    expect(replicaReads).toHaveLength(1);
  });

  it.each([
    ['with a session', REPLICA_B, SESSION_B, LABEL_B],
    ['without a session', BARE_A, null, BARE_LABEL_A],
  ])(
    'reads a picked replica %s by its id',
    async (_kind, replicaId, sessionId, label) => {
      newest = [
        replica(REPLICA_A, SESSION_A, NAME_A),
        replica(REPLICA_B, SESSION_B, NAME_B),
        bare(BARE_A),
      ];
      getLogs.mockResolvedValueOnce(
        page(line(REPLICA_A, SESSION_A, 'other', 2)),
      );
      getLogs.mockResolvedValue(page(line(replicaId, sessionId, 'picked', 1)));
      renderModal();
      await waitFor(() => expect(body().textContent).toContain('other'));

      await pick(label);

      await waitFor(() =>
        expect(body().textContent).toBe(`${shown(1)} [${label}] picked`),
      );
      expect(getLogs.mock.lastCall?.[1]).toEqual({
        scope: { deploymentId: DEPLOYMENT_ID },
        replicaIds: [replicaId],
        order: 'NEWEST_FIRST',
        first: 500,
      });

      await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
      await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(3));
      // Reads on from the newest line.
      expect(getLogs.mock.lastCall?.[1]).toMatchObject({
        replicaIds: [replicaId],
        order: 'OLDEST_FIRST',
      });
    },
  );

  it('looks up a replica outside the list once, and shows the id of one not found', async () => {
    newest = [replica(REPLICA_A, SESSION_A, NAME_A)];
    older = [replica(REPLICA_B, SESSION_B, NAME_B)];
    getLogs.mockResolvedValueOnce(
      page(
        line(REPLICA_OLD, SESSION_OLD, 'gone', 3),
        line(REPLICA_B, SESSION_B, 'older', 2),
        line(REPLICA_A, SESSION_A, 'new', 1),
      ),
    );
    getLogs.mockResolvedValue(
      page(line(REPLICA_OLD, SESSION_OLD, 'gone again', 4)),
    );
    renderModal();

    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [${LABEL_A}] new\n${shown(2)} [${LABEL_B}] older\n${shown(3)} [replica-…00000c] gone`,
      ),
    );
    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() => expect(body().textContent).toContain('gone again'));

    expect(replicaReads.filter((read) => read.replicaIds)).toEqual([
      { replicaIds: [REPLICA_B, REPLICA_OLD].toSorted() },
    ]);
  });

  it('tells apart replicas that could not be read by the end of their ids', async () => {
    // Made together, so their ids start alike.
    const twins = [
      '01a2d3d4-0000-7000-8000-000000aaaaa1',
      '01a2d3d4-0000-7000-8000-000000aaaaa2',
    ];
    newest = [replica(REPLICA_A, SESSION_A, NAME_A)];
    failedLookUps = 1;
    getLogs.mockResolvedValue(
      page(line(twins[1], null, 'two', 2), line(twins[0], null, 'one', 1)),
    );
    renderModal();

    await waitFor(() => expect(replicaReads).toHaveLength(2));
    await waitFor(() =>
      expect(body().textContent).toBe(
        `${shown(1)} [replica-…aaaaa1] one\n${shown(2)} [replica-…aaaaa2] two`,
      ),
    );
  });

  it('looks up a failed replica again on the next refresh only', async () => {
    newest = [replica(REPLICA_A, SESSION_A, NAME_A)];
    older = [replica(REPLICA_B, SESSION_B, NAME_B)];
    failedLookUps = 1;
    getLogs.mockResolvedValueOnce(page(line(REPLICA_B, SESSION_B, 'older', 1)));
    getLogs.mockResolvedValue(page());
    renderModal();

    await waitFor(() => expect(replicaReads).toHaveLength(2));
    await waitFor(() =>
      expect(body().textContent).toContain('[replica-…00000b]'),
    );
    expect(replicaReads).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }));

    await waitFor(() => expect(body().textContent).toContain(`[${LABEL_B}]`));
    expect(replicaReads.filter((read) => read.replicaIds)).toHaveLength(2);
  });

  it('tells apart replicas whose shortened names are the same', async () => {
    newest = [
      replica(REPLICA_A, SESSION_A, NAME_A),
      replica(REPLICA_B, SESSION_B, NAME_A),
    ];
    getLogs.mockResolvedValue(
      page(
        line(REPLICA_B, SESSION_B, 'b', 2),
        line(REPLICA_A, SESSION_A, 'a', 1),
      ),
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
