/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import SessionDetailContent from './SessionDetailContent';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The drawer is a summary: who, how long, why it waits or what it uses. */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      _config: {},
    }),
    useWebUINavigate: () => vi.fn(),
  };
});

vi.mock('../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/backendai')>();
  return {
    ...originalModule,
    useCurrentUserInfo: () => [{ uuid: 'session-user-uuid' }, vi.fn()],
    useCurrentUserRole: () => 'user',
    useResourceSlotsDetails: () => ({
      mergedResourceSlots: {},
      resourceSlotsInRG: {},
      deviceMetadata: {},
    }),
  };
});

vi.mock('./ComputeSessionNodeItems/EditableSessionName', () => ({
  default: () => null,
}));
vi.mock('./ComputeSessionNodeItems/SessionActionButtons', () => ({
  default: () => null,
}));
vi.mock('./ComputeSessionNodeItems/SessionStatusBadge', () => ({
  default: () => null,
}));
vi.mock('./ComputeSessionNodeItems/SessionReservation', () => ({
  default: () => null,
}));
vi.mock('./SessionSchedulingHistoryModal', () => ({ default: () => null }));

const SESSION_ID = '11111111-1111-4111-8111-111111111111';
const PAGE_PATH = `/project/default/session/${SESSION_ID}`;

const renderDrawer = async (session: Record<string, unknown>) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Session: () => ({
        entityId: SESSION_ID,
        name: 'test-session',
        project: { entityId: 'project-1' },
        user: { entityId: 'other-uuid', email: 'owner@example.com' },
        state: 'PENDING',
        sessionType: 'INTERACTIVE',
        tag: null,
        createdAt: '2026-07-29T00:00:00Z',
        resourceAllocation: { requested: [], used: [] },
        mainKernelGroup: null,
        idleChecks: { items: [] },
        dependencies: [],
        ...session,
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider
          router={createMemoryRouter(
            [
              {
                path: '/project/:projectName/session',
                handle: { scope: 'project' },
                element: (
                  <Suspense fallback={null}>
                    <SessionDetailContent id={SESSION_ID} project={null} />
                  </Suspense>
                ),
              },
            ],
            { initialEntries: ['/project/default/session'] },
          )}
        />
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  await screen.findByRole('link', { name: 'session.OpenSessionPage' });
  return environment;
};

const resolveLatestRecord = (
  environment: ReturnType<typeof createMockEnvironment>,
  items: Array<{ id: string; message: string; errorCode: string | null }>,
) =>
  act(async () => {
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.operation.name).toBe(
      'SessionWaitingReasonQuery',
    );
    environment.mock.resolve(operation, {
      data: { scopedTransitionHistories: { items } },
    });
  });

describe('SessionDetailContent summary', () => {
  it('links to the session page and shows the owner of another session', async () => {
    await renderDrawer({ state: 'TERMINATED' });

    expect(
      screen.getByRole('link', { name: 'session.OpenSessionPage' }),
    ).toHaveAttribute('href', PAGE_PATH);
    expect(screen.getByText('owner@example.com')).toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('leaves the owner out on my own session', async () => {
    await renderDrawer({
      state: 'TERMINATED',
      user: { entityId: 'session-user-uuid', email: 'me@example.com' },
    });

    expect(screen.queryByText('session.Owner')).not.toBeInTheDocument();
  });

  it('shows the message the server recorded for a waiting session', async () => {
    const environment = await renderDrawer({});
    await resolveLatestRecord(environment, [
      { id: 'h1', message: 'image pull is slow', errorCode: null },
    ]);

    expect(screen.getByText('image pull is slow')).toBeInTheDocument();
    expect(
      screen.queryByText('session.WaitingNoReasonPending'),
    ).not.toBeInTheDocument();
  });

  it('says there is no detailed reason, and links the awaited sessions', async () => {
    const environment = await renderDrawer({});
    await resolveLatestRecord(environment, []);

    expect(
      screen.getByText('session.WaitingNoReasonPending'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'session.SessionSchedulingHistory' }),
    ).toHaveAttribute('href', `${PAGE_PATH}?tab=scheduling-history`);
  });

  it('names the unfinished sessions it waits for', async () => {
    const environment = await renderDrawer({
      dependencies: [
        { entityId: 'dep-running', name: 'prepare', state: 'RUNNING' },
        { entityId: 'dep-done', name: 'download', state: 'TERMINATED' },
      ],
    });
    await resolveLatestRecord(environment, []);

    expect(
      screen.getByText('session.WaitingForDependencies'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('session.WaitingNoReasonPending'),
    ).not.toBeInTheDocument();
  });

  it('shows the current utilization of a running session', async () => {
    const environment = await renderDrawer({
      state: 'RUNNING',
      resourceAllocation: {
        requested: [{ slotName: 'mem', quantity: '1073741824' }],
        used: [{ slotName: 'mem', quantity: '1073741824' }],
      },
    });
    await act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: {
          publicMetricPresets: {
            items: [
              { queryTemplate: 'sum(backendai_container_utilization{{}})' },
            ],
          },
        },
      });
    });
    await act(async () => {
      const series = (name: string, value: string) => ({
        metric: [
          { key: 'backendai_session_id', value: SESSION_ID },
          { key: 'backendai_kernel_id', value: 'kernel-1' },
          { key: 'value_type', value: 'pct' },
          { key: 'container_metric_name', value: name },
        ],
        values: [{ value }],
      });
      environment.mock.resolveMostRecentOperation({
        data: { scopedSessionMetric: { result: [series('mem', '25')] } },
      });
    });

    expect(
      await screen.findByRole('progressbar', {
        name: 'session.launcher.Memory',
      }),
    ).toHaveAttribute('aria-valuenow', '25');
    expect(
      screen.queryByRole('progressbar', { name: 'session.launcher.CPU' }),
    ).not.toBeInTheDocument();
  });
});
