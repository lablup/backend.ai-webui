/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentStartupDiagnosisCard from './DeploymentStartupDiagnosisCard';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

// `t` returns the key, plus the interpolated values when there are any.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      options ? `${key}:${Object.values(options).join(',')}` : key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
  }),
}));

const getLogs = vi.fn();
vi.mock('../../../hooks', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({ get_logs: getLogs }),
  };
});

const messageSuccess = vi.fn();
vi.mock('../../../app-shim', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: { success: messageSuccess, error: vi.fn() },
        modal: {},
      }),
    },
  };
});

vi.mock('../../../components/AutoUpdateFetchKeyButton', async () => {
  const React = await import('react');
  // Every press hands out a new key, as the real button does.
  let presses = 0;
  return {
    default: (props: any) =>
      React.createElement(
        'div',
        { 'data-testid': 'refresh' },
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: () =>
              props.onChange(`auto-tick-${++presses}`, { isAuto: true }),
          },
          'auto-refresh',
        ),
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: () =>
              props.onChange(`manual-click-${++presses}`, { isAuto: false }),
          },
          'manual-refresh',
        ),
      ),
  };
});

vi.mock(
  '../../../components/ComputeSessionNodeItems/ContainerLogModalWithLazyQueryLoader',
  async () => {
    const React = await import('react');
    return {
      default: (props: any) =>
        props.open
          ? React.createElement('div', {
              'data-testid': 'log-modal',
              'data-session-id': props.sessionId,
            })
          : null,
    };
  },
);

const at = (minute: number) =>
  new Date(Date.UTC(2026, 11, 1, 0, minute)).toISOString();

const historyEdge = (
  id: string,
  minute: number,
  fromStatus: string,
  toStatus: string,
  extra: Record<string, unknown> = {},
) => ({
  node: {
    id,
    fromStatus,
    toStatus,
    result: 'SUCCESS',
    message: null,
    errorCode: null,
    attempts: 1,
    createdAt: at(minute),
    updatedAt: at(minute),
    ...extra,
  },
});

const revisionEdge = (revisionNumber: number) => ({
  node: {
    id: btoa(`ModelRevision:revision-${revisionNumber}`),
    fieldId: `revision-${revisionNumber}`,
    revisionNumber,
  },
});

interface Scenario {
  revisions: Array<ReturnType<typeof revisionEdge>>;
  currentRevisionId?: string;
  deployingRevisionId?: string;
  replicaStatus: string;
  /** Defaults to `session-1`. */
  sessionEntityId?: string;
  sessionStatus: string;
  sessionHistory: Array<ReturnType<typeof historyEdge>>;
  routeHistory: Array<ReturnType<typeof historyEdge>>;
}

// Revision #7 is being deployed; #6 stays current unless a scenario says otherwise.
const FAILED_CONTAINER: Scenario = {
  revisions: [revisionEdge(7), revisionEdge(6)],
  currentRevisionId: 'revision-5',
  deployingRevisionId: 'revision-7',
  replicaStatus: 'TERMINATED',
  sessionStatus: 'TERMINATED',
  sessionHistory: [
    historyEdge('s1', 1, 'PENDING', 'SCHEDULED'),
    historyEdge('s2', 2, 'SCHEDULED', 'PREPARING'),
    historyEdge('s3', 3, 'PREPARING', 'PREPARED'),
    historyEdge('s4', 4, 'PREPARED', 'CREATING'),
    historyEdge('s5', 5, 'CREATING', 'RUNNING'),
    historyEdge('s6', 7, 'RUNNING', 'TERMINATING'),
    historyEdge('s7', 8, 'TERMINATING', 'TERMINATED'),
  ],
  routeHistory: [
    historyEdge('r1', 9, 'provisioning', 'terminating', {
      result: 'FAILURE',
      message: 'Session terminated',
      errorCode: 'route-session-gone',
    }),
  ],
};

const HEALTH_CHECKING: Scenario = {
  revisions: [revisionEdge(7)],
  deployingRevisionId: 'revision-7',
  replicaStatus: 'PROVISIONING',
  sessionStatus: 'RUNNING',
  sessionHistory: FAILED_CONTAINER.sessionHistory.slice(0, 5),
  routeHistory: [],
};

const WAITING_FOR_RESOURCES: Scenario = {
  revisions: [revisionEdge(7)],
  deployingRevisionId: 'revision-7',
  replicaStatus: 'PROVISIONING',
  sessionStatus: 'PENDING',
  sessionHistory: [
    historyEdge('s1', 0, 'PENDING', 'PENDING', {
      result: 'NEED_RETRY',
      message: 'No resources available',
      attempts: 12,
      updatedAt: at(3),
    }),
  ],
  routeHistory: [],
};

// The container failed to start, and the session history recorded why.
const CONTAINER_NOT_CREATED: Scenario = {
  revisions: [revisionEdge(7)],
  deployingRevisionId: 'revision-7',
  replicaStatus: 'FAILED_TO_START',
  sessionStatus: 'ERROR',
  sessionHistory: [
    ...FAILED_CONTAINER.sessionHistory.slice(0, 4),
    historyEdge('s5', 5, 'CREATING', 'ERROR', {
      result: 'FAILURE',
      message: 'Model definition file not found: /models/model-definition.yaml',
    }),
  ],
  routeHistory: [],
};

const LOAD_LOG = 'deployment.startupDiagnosis.LoadLastLogLines';
const loadLog = async () =>
  userEvent.click(await screen.findByRole('button', { name: LOAD_LOG }));

let environment: RelayMockEnvironment;
let operations: Array<{ name: string; variables: Record<string, any> }>;

const renderCard = (
  scenario: Scenario,
  {
    addRevisionDisabledReason,
    answeredOperations = 3,
  }: { addRevisionDisabledReason?: string; answeredOperations?: number } = {},
) => {
  environment = createMockEnvironment();
  operations = [];
  const resolve = (operation: OperationDescriptor) => {
    operations.push({
      name: operation.request.node.params.name,
      variables: operation.request.variables,
    });
    return MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        entityId: 'deployment-0000',
        currentRevisionId: scenario.currentRevisionId ?? null,
        deployingRevisionId: scenario.deployingRevisionId ?? null,
        currentRevision: scenario.currentRevisionId
          ? revisionEdge(Number(scenario.currentRevisionId.split('-')[1])).node
          : null,
      }),
      ModelRevisionConnection: () => ({ edges: scenario.revisions }),
      ModelReplicaConnection: () => ({
        edges: [
          {
            node: {
              id: btoa('ModelReplica:replica-1'),
              fieldId: 'replica-1',
              status: scenario.replicaStatus,
              sessionV2: {
                id: btoa(
                  `SessionV2:${scenario.sessionEntityId ?? 'session-1'}`,
                ),
                entityId: scenario.sessionEntityId ?? 'session-1',
                metadata: { accessKey: 'AKIAOWNER' },
                lifecycle: { status: scenario.sessionStatus },
              },
            },
          },
        ],
      }),
      SessionSchedulingHistoryConnection: () => ({
        edges: scenario.sessionHistory,
      }),
      RouteHistoryConnection: () => ({ edges: scenario.routeHistory }),
    });
  };
  // A queued resolver answers one operation: by default the two queries and
  // the mutation.
  for (let i = 0; i < answeredOperations; i++) {
    environment.mock.queueOperationResolver((operation) => resolve(operation));
  }
  const onAddRevisionFrom = vi.fn();
  const onRevisionApplied = vi.fn();
  const onOpenRevisionHistory = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: 0 } } })}
    >
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter>
          <Suspense fallback={null}>
            <DeploymentStartupDiagnosisCard
              deploymentId={btoa('ModelDeployment:deployment-0000')}
              revision={{ fieldId: 'revision-7', revisionNumber: 7 }}
              addRevisionDisabledReason={addRevisionDisabledReason}
              onAddRevisionFrom={onAddRevisionFrom}
              onRevisionApplied={onRevisionApplied}
              onOpenRevisionHistory={onOpenRevisionHistory}
            />
          </Suspense>
        </MemoryRouter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return { onAddRevisionFrom, onRevisionApplied, onOpenRevisionHistory };
};

describe('DeploymentStartupDiagnosisCard (#12030)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getLogs.mockResolvedValue({ result: { logs: 'loading model\nOOM\n' } });
  });

  it('shows the stage that failed with the message the history recorded', async () => {
    renderCard(FAILED_CONTAINER);

    await waitFor(() =>
      expect(
        operations.find(
          (operation) => operation.name === 'DeploymentStartupDiagnosisQuery',
        )?.variables,
      ).toEqual({
        deploymentId: btoa('ModelDeployment:deployment-0000'),
        revisionId: 'revision-7',
        revisionNumber: 7,
      }),
    );

    expect(
      await screen.findByText(
        'deployment.startupDiagnosis.RevisionDidNotStart:7',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('deployment.startupDiagnosis.StateDone'),
    ).toHaveLength(2);
    expect(
      screen.getByText('deployment.startupDiagnosis.StateFailed'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('deployment.startupDiagnosis.StateWaiting'),
    ).toBeInTheDocument();
    expect(screen.getByText('Session terminated')).toBeInTheDocument();
    expect(screen.getByText('route-session-gone')).toBeInTheDocument();
  });

  it("loads the last log lines only when asked, with the session owner's key, and opens the full log", async () => {
    renderCard(FAILED_CONTAINER);

    expect(
      await screen.findByText(
        'deployment.startupDiagnosis.LoadLastLogLinesNote',
      ),
    ).toBeInTheDocument();
    expect(getLogs).not.toHaveBeenCalled();

    await loadLog();
    expect(await screen.findByText(/OOM/)).toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByText(/^deployment\.startupDiagnosis\.hint\./),
    ).not.toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledWith(
      'session-1',
      'AKIAOWNER',
      null,
      15_000,
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: 'deployment.startupDiagnosis.ViewFullLog',
      }),
    );
    expect(await screen.findByTestId('log-modal')).toHaveAttribute(
      'data-session-id',
      btoa('ComputeSessionNode:session-1'),
    );
  });

  it('after loading, fetches the log again on a manual refresh only', async () => {
    renderCard(FAILED_CONTAINER, { answeredOperations: 8 });
    const countRuns = (name: string) =>
      operations.filter((operation) => operation.name === name).length;
    const waitForRuns = (count: number) =>
      waitFor(() => {
        expect(countRuns('DeploymentStartupDiagnosisQuery')).toBe(count);
        expect(countRuns('DeploymentReplicaStartupQuery')).toBe(count);
      });
    await screen.findByRole('button', { name: LOAD_LOG });

    await userEvent.click(screen.getByText('manual-refresh'));
    await waitForRuns(2);
    expect(getLogs).not.toHaveBeenCalled();

    await loadLog();
    expect(await screen.findByText(/OOM/)).toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByText('auto-refresh'));
    await waitForRuns(3);
    expect(await screen.findByText(/OOM/)).toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByText('manual-refresh'));
    await waitForRuns(4);
    await waitFor(() => expect(getLogs).toHaveBeenCalledTimes(2));
  });

  it('does not fetch the log again when a timer tick brings a new status', async () => {
    const scenario = { ...HEALTH_CHECKING };
    renderCard(scenario, { answeredOperations: 4 });
    await loadLog();
    expect(await screen.findByText(/OOM/)).toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledTimes(1);

    scenario.replicaStatus = 'TERMINATING';
    await userEvent.click(screen.getByText('auto-refresh'));

    expect(
      await screen.findByText(
        'deployment.startupDiagnosis.RevisionDidNotStart:7',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/OOM/)).toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledTimes(1);
  });

  it("asks again before loading a newer replica's log", async () => {
    const scenario = { ...FAILED_CONTAINER };
    renderCard(scenario, { answeredOperations: 4 });
    await loadLog();
    expect(await screen.findByText(/OOM/)).toBeInTheDocument();

    scenario.sessionEntityId = 'session-2';
    await userEvent.click(screen.getByText('auto-refresh'));

    expect(
      await screen.findByRole('button', { name: LOAD_LOG }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/OOM/)).not.toBeInTheDocument();
    expect(getLogs).toHaveBeenCalledTimes(1);
  });

  it('keeps the diagnosis on screen while a timer tick is on its way', async () => {
    renderCard(FAILED_CONTAINER, { answeredOperations: 2 });
    expect(await screen.findByText('Session terminated')).toBeVisible();
    await loadLog();
    expect(await screen.findByText(/OOM/)).toBeVisible();

    await userEvent.click(screen.getByText('auto-refresh'));

    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(screen.getByText('Session terminated')).toBeVisible();
    expect(screen.getByText(/OOM/)).toBeVisible();
  });

  it('says why when the log cannot be loaded', async () => {
    getLogs.mockRejectedValue({
      title: 'Kernel not ready',
      message: 'Kernel not ready',
    });
    renderCard(FAILED_CONTAINER);
    await loadLog();

    expect(
      await screen.findByText(
        /^deployment\.startupDiagnosis\.LogUnavailable:.*Kernel not ready/,
      ),
    ).toBeInTheDocument();
  });

  it('says so when the container wrote no log', async () => {
    getLogs.mockResolvedValue({ result: { logs: '' } });
    renderCard(FAILED_CONTAINER);
    await loadLog();

    expect(
      await screen.findByText('deployment.startupDiagnosis.NoLogRecorded'),
    ).toBeInTheDocument();
  });

  it('shows a replica still waiting for resources, without a log', async () => {
    renderCard(WAITING_FOR_RESOURCES);

    expect(
      await screen.findByText(
        'deployment.startupDiagnosis.RevisionIsStarting:7',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('general.InProgress')).toBeInTheDocument();
    expect(screen.getByText('No resources available')).toBeInTheDocument();
    expect(
      screen.getByText('deployment.startupDiagnosis.Attempts:12'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('deployment.startupDiagnosis.NoContainerYet'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: LOAD_LOG }),
    ).not.toBeInTheDocument();
    expect(getLogs).not.toHaveBeenCalled();
  });

  it('suggests a fix for a known cause in the loaded log, ahead of the revision entries', async () => {
    getLogs.mockResolvedValue({
      result: {
        logs: 'loading model\ntorch.OutOfMemoryError: CUDA out of memory.\n',
      },
    });
    const { onAddRevisionFrom } = renderCard(FAILED_CONTAINER);
    await screen.findByRole('button', { name: LOAD_LOG });
    expect(
      screen.queryByText('deployment.startupDiagnosis.hint.GpuOutOfMemory'),
    ).not.toBeInTheDocument();

    await loadLog();
    const hint = await screen.findByText(
      'deployment.startupDiagnosis.hint.GpuOutOfMemory',
    );
    expect(
      screen.getByText(
        'deployment.startupDiagnosis.hint.GpuOutOfMemoryDescription',
      ),
    ).toBeInTheDocument();
    expect(
      hint.compareDocumentPosition(
        screen.getByText('deployment.startupDiagnosis.CheckRuntimeParameters'),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await userEvent.click(
      screen.getByRole('button', {
        name: 'deployment.startupDiagnosis.EditSettings',
      }),
    );
    expect(onAddRevisionFrom).toHaveBeenCalledWith(
      expect.objectContaining({ fieldId: 'revision-7', revisionNumber: 7 }),
    );
  });

  it('suggests a fix from the recorded error without loading the log', async () => {
    renderCard(CONTAINER_NOT_CREATED);

    expect(
      await screen.findByText('deployment.startupDiagnosis.hint.FileNotFound'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: LOAD_LOG })).toBeInTheDocument();
    expect(getLogs).not.toHaveBeenCalled();
  });

  it('offers no rollback without an earlier revision', async () => {
    renderCard(WAITING_FOR_RESOURCES);

    await screen.findByText('deployment.startupDiagnosis.RevisionIsStarting:7');
    expect(
      screen.queryByText(/deployment\.startupDiagnosis\.GoBackToRevision/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('deployment.startupDiagnosis.ApplyAnotherRevision'),
    ).not.toBeInTheDocument();
  });

  it('opens a new revision from the failing one', async () => {
    const { onAddRevisionFrom } = renderCard(WAITING_FOR_RESOURCES);

    await userEvent.click(
      await screen.findByRole('button', {
        name: 'deployment.startupDiagnosis.EditParameters',
      }),
    );

    expect(onAddRevisionFrom).toHaveBeenCalledWith(
      expect.objectContaining({ fieldId: 'revision-7', revisionNumber: 7 }),
      'modelAndRuntime',
    );
  });

  it('disables the edit entries with the reason the page gives', async () => {
    const { onAddRevisionFrom } = renderCard(CONTAINER_NOT_CREATED, {
      addRevisionDisabledReason:
        'deployment.AddRevisionDisabledProjectMismatch',
    });

    for (const name of [
      'deployment.startupDiagnosis.EditSettings',
      'deployment.startupDiagnosis.EditParameters',
      'deployment.startupDiagnosis.EditResources',
    ]) {
      const button = await screen.findByRole('button', { name });
      expect(button).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(button, { pointerEventsCheck: 0 });
    }
    expect(onAddRevisionFrom).not.toHaveBeenCalled();
    expect(
      screen.getAllByText('deployment.AddRevisionDisabledProjectMismatch')
        .length,
    ).toBeGreaterThan(0);
  });

  it('does not offer a failed attempt that never became current', async () => {
    // #5 is current; #6 failed and #7, made from it, is failing too.
    renderCard(FAILED_CONTAINER);

    expect(
      await screen.findByRole('button', {
        name: 'deployment.startupDiagnosis.OpenRevisionHistory',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'deployment.startupDiagnosis.ApplyRevisionNumber:6',
      }),
    ).not.toBeInTheDocument();
  });

  it('applies the revision before a failing current one after confirmation', async () => {
    const { onRevisionApplied } = renderCard({
      ...FAILED_CONTAINER,
      currentRevisionId: 'revision-7',
      deployingRevisionId: undefined,
    });

    await userEvent.click(
      await screen.findByRole('button', {
        name: 'deployment.startupDiagnosis.ApplyRevisionNumber:6',
      }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'deployment.Apply' }),
    );

    await waitFor(() => expect(onRevisionApplied).toHaveBeenCalledTimes(1));
    expect(
      operations.find(
        (operation) =>
          operation.name === 'useActivateDeploymentRevisionMutation',
      )?.variables.input,
    ).toEqual({ deploymentId: 'deployment-0000', revisionId: 'revision-6' });
    expect(messageSuccess).toHaveBeenCalledWith('deployment.ApplySuccess:6');
  });

  it('points to the revision history when the previous revision is the current one', async () => {
    const { onOpenRevisionHistory } = renderCard({
      ...FAILED_CONTAINER,
      currentRevisionId: 'revision-6',
    });

    await userEvent.click(
      await screen.findByRole('button', {
        name: 'deployment.startupDiagnosis.OpenRevisionHistory',
      }),
    );

    expect(onOpenRevisionHistory).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByText(/deployment\.startupDiagnosis\.GoBackToRevision/),
    ).not.toBeInTheDocument();
  });
});
