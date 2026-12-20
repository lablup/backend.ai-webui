/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentRecentReplicasCard from './DeploymentRecentReplicasCard';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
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

const REPLICA = {
  id: btoa('ModelReplica:replica-1'),
  fieldId: 'replica-1',
  status: 'RUNNING',
  healthStatus: 'HEALTHY',
  createdAt: '2026-12-18T00:00:00Z',
  revision: { id: btoa('ModelRevision:revision-7'), revisionNumber: 7 },
  sessionV2: { id: btoa('SessionV2:session-1'), entityId: 'session-1' },
};

let environment: RelayMockEnvironment;

const renderCard = (onViewAll = vi.fn()) => {
  environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter>
        <Suspense fallback={null}>
          <DeploymentRecentReplicasCard
            deploymentId="deployment-global-id"
            project={{ id: 'project-id', name: 'project-name' }}
            onViewAll={onViewAll}
          />
        </Suspense>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  return onViewAll;
};

const resolveReplicaQuery = async (
  edges: Array<{ node: Record<string, unknown> }>,
) => {
  let variables: Record<string, any> = {};
  await waitFor(() => {
    const operation = environment.mock.getMostRecentOperation();
    variables = operation.request.variables;
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        ModelReplicaConnection: () => ({ count: edges.length, edges }),
      }),
    );
  });
  return variables;
};

describe('DeploymentRecentReplicasCard (#12029)', () => {
  it('lists the newest replicas with their lifecycle, health and revision', async () => {
    renderCard();

    const variables = await resolveReplicaQuery([{ node: REPLICA }]);

    expect(variables).toEqual({
      deploymentId: 'deployment-global-id',
      limit: 5,
    });
    expect(await screen.findByText('replica-1')).toBeInTheDocument();
    expect(screen.getByText('replicaStatus.Running')).toBeInTheDocument();
    expect(screen.getByText('replicaStatus.Healthy')).toBeInTheDocument();
    expect(
      screen.getByText('deployment.events.ReplicaRevisionCreated:7'),
    ).toBeInTheDocument();
  });

  it("opens the replica's session in the drawer with the page project", async () => {
    renderCard();
    await resolveReplicaQuery([{ node: REPLICA }]);

    fireEvent.click(await screen.findByText('general.Session'));

    const drawer = await screen.findByTestId('session-drawer');
    expect(drawer).toHaveAttribute('data-session-id', 'session-1');
    expect(drawer).toHaveAttribute('data-project-id', 'project-id');
  });

  it('says so when no replica is up', async () => {
    renderCard();
    await resolveReplicaQuery([]);

    expect(
      await screen.findByText('deployment.events.NoCurrentReplicas'),
    ).toBeInTheDocument();
    expect(screen.queryByText('general.Session')).not.toBeInTheDocument();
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
