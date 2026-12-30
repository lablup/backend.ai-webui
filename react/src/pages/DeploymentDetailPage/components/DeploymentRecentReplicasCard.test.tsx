/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentRecentReplicasCard from './DeploymentRecentReplicasCard';
import '@testing-library/jest-dom';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, useState } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

// `t` returns the key, plus the interpolated revision number when one is passed.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { revisionNumber?: number }) =>
      options?.revisionNumber === undefined
        ? key
        : `${key}:${options.revisionNumber}`,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
  }),
}));

vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
  useHasStoredUserSetting: () => false,
}));

vi.mock('../../../components/AutoUpdateFetchKeyButton', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('button', {
        'data-testid': 'refresh',
        onClick: () =>
          props.onChange(new Date().toISOString(), { isAuto: true }),
      }),
  };
});

vi.mock('../../../components/SessionDetailDrawer', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      props.open
        ? React.createElement('div', {
            'data-testid': 'session-drawer',
            'data-session-id': props.sessionId,
            'data-project-id': props.project?.id ?? '',
          })
        : null,
  };
});

vi.mock('../../../components/DeploymentRevisionDetailDrawer', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      props.open
        ? React.createElement('div', { 'data-testid': 'revision-drawer' })
        : null,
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

const REPLICA = {
  id: btoa('ModelReplica:replica-1'),
  fieldId: 'replica-1',
  status: 'RUNNING',
  healthStatus: 'HEALTHY',
  createdAt: '2026-12-18T00:00:00Z',
  revision: {
    id: btoa('ModelRevision:revision-7'),
    fieldId: 'revision-7',
    revisionNumber: 7,
  },
  sessionV2: { id: btoa('SessionV2:session-1'), entityId: 'session-1' },
};

let environment: RelayMockEnvironment;

// The page query's share of the card: the header's available / desired count.
const Harness: React.FC<{ onViewAll: () => void }> = ({ onViewAll }) => {
  // Stands in for the page's refresh button.
  const [refreshKey, setRefreshKey] = useState<string>();
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentRecentReplicasCardTestQuery($deploymentId: ID!) {
        deployment(id: $deploymentId) {
          ...DeploymentRecentReplicasCard_deployment
        }
      }
    `,
    { deploymentId: 'deployment-global-id' },
  );
  return (
    <>
      <DeploymentRecentReplicasCard
        deploymentFrgmt={data.deployment}
        deploymentId="deployment-global-id"
        project={{ id: 'project-id', name: 'project-name' }}
        onViewAll={onViewAll}
        refreshKey={refreshKey}
      />
      <button type="button" onClick={() => setRefreshKey('pressed')}>
        page refresh
      </button>
    </>
  );
};

const countsResolver = (available: number, desired: number) => ({
  ModelDeployment: () => ({
    id: 'deployment-global-id',
    replicaState: { desiredReplicaCount: desired },
  }),
  ModelReplicaConnection: (context: any) =>
    context.alias === 'healthyReplicas'
      ? { count: available }
      : context.alias === 'uncheckedReplicas'
        ? { count: 0, edges: [] }
        : undefined,
});

const renderCard = (onViewAll = vi.fn()) => {
  environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    operation.request.node.params.name ===
    'DeploymentRecentReplicasCardTestQuery'
      ? MockPayloadGenerator.generate(operation, countsResolver(1, 3))
      : null,
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter>
        <Suspense fallback={null}>
          <Harness onViewAll={onViewAll} />
        </Suspense>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  return onViewAll;
};

const resolveReplicaQuery = async (
  edges: Array<{ node: Record<string, unknown> }>,
  counts = { available: 1, desired: 3 },
) => {
  let variables: Record<string, any> = {};
  await waitFor(() => {
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe(
      'DeploymentRecentReplicaListQuery',
    );
    variables = operation.request.variables;
    const counted = countsResolver(counts.available, counts.desired);
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        ModelDeployment: counted.ModelDeployment,
        ModelReplicaConnection: (context: any) =>
          counted.ModelReplicaConnection(context) ?? {
            count: edges.length,
            edges,
          },
      }),
    );
  });
  return variables;
};

describe('DeploymentRecentReplicasCard (#12029)', () => {
  it('reads the list again when the page refresh is pressed', async () => {
    const user = userEvent.setup();
    renderCard();
    await resolveReplicaQuery([{ node: REPLICA }]);
    const listQueries = () =>
      environment.mock
        .getAllOperations()
        .filter(
          (operation) =>
            operation.request.node.params.name ===
            'DeploymentRecentReplicaListQuery',
        ).length;
    expect(listQueries()).toBe(0);

    await user.click(screen.getByRole('button', { name: 'page refresh' }));

    await waitFor(() => expect(listQueries()).toBe(1));
  });

  it('lists the newest replicas with their health and revision', async () => {
    renderCard();

    const variables = await resolveReplicaQuery([{ node: REPLICA }]);

    expect(variables).toEqual({
      deploymentId: 'deployment-global-id',
      limit: 5,
    });
    const replica = await screen.findByRole('listitem');
    expect(replica).toHaveTextContent('replica-1');
    expect(replica).toHaveTextContent('replicaStatus.Healthy');
    expect(replica).toHaveTextContent('#7');
    expect(replica).toHaveTextContent('revision-7');
    expect(screen.queryByTestId('revision-drawer')).not.toBeInTheDocument();

    fireEvent.click(within(replica).getByText('#7'));

    expect(await screen.findByTestId('revision-drawer')).toBeInTheDocument();
    // A running replica is described by its health alone.
    expect(replica).not.toHaveTextContent('replicaStatus.Running');
  });

  it('also shows the lifecycle status of a replica that is not running', async () => {
    renderCard();

    await resolveReplicaQuery([
      {
        node: {
          ...REPLICA,
          status: 'PROVISIONING',
          healthStatus: 'NOT_CHECKED',
        },
      },
    ]);

    const replica = await screen.findByRole('listitem');
    expect(replica).toHaveTextContent('replicaStatus.Provisioning');
    expect(replica).toHaveTextContent('replicaStatus.NotChecked');
  });

  it('counts available of desired replicas in the header and refreshes it with the list', async () => {
    renderCard();

    expect(await screen.findByText('1 / 3')).toBeInTheDocument();

    await resolveReplicaQuery([{ node: REPLICA }], {
      available: 2,
      desired: 3,
    });

    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
  });

  it("opens the replica's session in the drawer with the page project", async () => {
    renderCard();
    await resolveReplicaQuery([{ node: REPLICA }]);

    fireEvent.click(await screen.findByText('general.Session'));

    const drawer = await screen.findByTestId('session-drawer');
    expect(drawer).toHaveAttribute('data-session-id', 'session-1');
    expect(drawer).toHaveAttribute('data-project-id', 'project-id');
  });

  it("opens the replica's container logs", async () => {
    renderCard();
    await resolveReplicaQuery([{ node: REPLICA }]);

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'deployment.events.ReplicaLogs',
      }),
    );

    expect(await screen.findByTestId('log-modal')).toHaveAttribute(
      'data-session-id',
      btoa('ComputeSessionNode:session-1'),
    );
  });

  it('asks for the replicas that failed to start too, as its description says', async () => {
    renderCard();

    const text = await waitFor(() => {
      const operation = environment.mock.getMostRecentOperation();
      expect(operation.request.node.params.name).toBe(
        'DeploymentRecentReplicaListQuery',
      );
      return operation.request.node.params.text ?? '';
    });
    expect(text).toContain('notIn: [TERMINATED]');
    await resolveReplicaQuery([]);
  });

  it('says so when no replica is up', async () => {
    renderCard();
    await resolveReplicaQuery([]);

    expect(
      await screen.findByText('deployment.events.NoCurrentReplicas'),
    ).toBeInTheDocument();
    expect(screen.queryByText('general.Session')).not.toBeInTheDocument();
    expect(
      screen.queryByText('deployment.events.ReplicaLogs'),
    ).not.toBeInTheDocument();
  });

  it('keeps the listed replicas on screen while a refresh is on its way', async () => {
    renderCard();
    await resolveReplicaQuery([{ node: REPLICA }]);
    expect(await screen.findByText('replica-1')).toBeVisible();

    fireEvent.click(screen.getByTestId('refresh'));

    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(screen.getByText('replica-1')).toBeVisible();
  });

  it('hands "View all" to the page', async () => {
    const onViewAll = renderCard();
    await resolveReplicaQuery([]);

    fireEvent.click(
      await screen.findByRole('button', { name: /dashboard\.card\.ViewAll/ }),
    );

    expect(onViewAll).toHaveBeenCalledTimes(1);
  });
});
