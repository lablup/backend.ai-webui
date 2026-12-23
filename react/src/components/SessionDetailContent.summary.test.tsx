/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import SessionDetailContent from './SessionDetailContent';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, useState, useTransition } from 'react';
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
const OTHER_ID = '22222222-2222-4222-8222-222222222222';
const PAGE_PATH = `/project/default/session/${SESSION_ID}`;

const SESSION = {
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
};

// The drawer's refresh button and a change of the opened session.
const Drawer = () => {
  const [fetchKey, setFetchKey] = useState('0');
  const [id, setId] = useState(SESSION_ID);
  const [, startTransition] = useTransition();
  return (
    <>
      <button
        onClick={() =>
          // As `SessionDetailDrawer` refreshes: the content stays meanwhile.
          startTransition(() => setFetchKey(`${Number(fetchKey) + 1}`))
        }
      >
        refresh
      </button>
      <button onClick={() => setId(OTHER_ID)}>other session</button>
      <Suspense fallback={null}>
        <SessionDetailContent id={id} fetchKey={fetchKey} project={null} />
      </Suspense>
    </>
  );
};

const renderDrawer = async (session: Record<string, unknown>) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) => {
    const { dependencies, ...fields } = session;
    const payload = MockPayloadGenerator.generate(operation, {
      Session: () => ({ ...SESSION, ...fields }),
    });
    // Set past the resolver, which would answer for the dependencies too.
    if (dependencies) {
      Object.assign(payload.data!.internalLoadedSession as object, {
        dependencies,
      });
    }
    return payload;
  });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider
          router={createMemoryRouter(
            [
              {
                path: '/project/:projectName/session',
                handle: { scope: 'project' },
                element: <Drawer />,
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

const findRecordQuery = async (
  environment: ReturnType<typeof createMockEnvironment>,
) => {
  const find = () =>
    environment.mock
      .getAllOperations()
      .find(
        (operation) =>
          operation.request.node.operation.name === 'SessionWaitingReasonQuery',
      );
  await waitFor(() => expect(find()).toBeDefined());
  return find()!;
};

/** What the server answers when the non-null history field fails. */
const failLatestRecord = async (
  environment: ReturnType<typeof createMockEnvironment>,
) => {
  const operation = await findRecordQuery(environment);
  await act(async () => {
    environment.mock.resolve(operation, {
      data: null,
      errors: [{ message: 'history is unavailable' }],
    } as never);
  });
};

const answerRecord = async (
  environment: ReturnType<typeof createMockEnvironment>,
  message: string,
) => {
  const operation = await findRecordQuery(environment);
  await act(async () => {
    environment.mock.resolve(operation, {
      data: {
        scopedTransitionHistories: {
          items: [{ id: 'h1', message, errorCode: null }],
        },
      },
    });
  });
};

const refresh = async (
  environment: ReturnType<typeof createMockEnvironment>,
) => {
  await userEvent.click(screen.getByRole('button', { name: 'refresh' }));
  const operation = environment.mock
    .getAllOperations()
    .find(
      (pending) =>
        pending.request.node.operation.name === 'SessionDetailContentQuery',
    )!;
  await act(async () => {
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        Session: () => ({ ...SESSION }),
      }),
    );
  });
};

describe('SessionDetailContent summary', () => {
  it('keeps the drawer when the records cannot be read, and reads again on a refresh', async () => {
    const environment = await renderDrawer({});
    await failLatestRecord(environment);

    expect(
      await screen.findByText('session.WaitingReasonUnavailable'),
    ).toBeInTheDocument();

    await refresh(environment);
    await answerRecord(environment, 'image pull is slow');

    expect(await screen.findByText('image pull is slow')).toBeInTheDocument();
    expect(
      screen.queryByText('session.WaitingReasonUnavailable'),
    ).not.toBeInTheDocument();
  });

  it('keeps the notice while a session whose read failed is read again', async () => {
    const environment = await renderDrawer({});
    await failLatestRecord(environment);
    await screen.findByText('session.WaitingReasonUnavailable');

    await refresh(environment);
    await findRecordQuery(environment);

    expect(
      screen.getByText('session.WaitingReasonUnavailable'),
    ).toBeInTheDocument();
  });

  it('keeps the last message while a refresh is running', async () => {
    const environment = await renderDrawer({});
    await answerRecord(environment, 'image pull is slow');

    await refresh(environment);
    await findRecordQuery(environment);

    expect(await screen.findByText('image pull is slow')).toBeInTheDocument();
  });

  it('drops the message of the previous session', async () => {
    const environment = await renderDrawer({});
    await answerRecord(environment, 'image pull is slow');
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Session: () => ({
          ...SESSION,
          entityId: OTHER_ID,
          id: 'other',
          resourceAllocation: { requested: [], used: [] },
        }),
      }),
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'other session' }),
    );

    await waitFor(() =>
      expect(screen.queryByText('image pull is slow')).not.toBeInTheDocument(),
    );
    expect(await screen.findByText(OTHER_ID)).toBeInTheDocument();
  });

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

    expect(await screen.findByText('image pull is slow')).toBeInTheDocument();
    expect(
      screen.queryByText('session.WaitingNoReasonPending'),
    ).not.toBeInTheDocument();
  });

  it('says there is no detailed reason, and links the awaited sessions', async () => {
    const environment = await renderDrawer({});
    await resolveLatestRecord(environment, []);

    expect(
      await screen.findByText('session.WaitingNoReasonPending'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'session.SessionSchedulingHistory' }),
    ).toHaveAttribute('href', `${PAGE_PATH}?tab=scheduling-history`);
  });

  it('names the unfinished sessions it waits for', async () => {
    const environment = await renderDrawer({
      dependencies: [
        {
          id: 'd1',
          entityId: 'dep-running',
          name: 'prepare',
          state: 'RUNNING',
        },
        {
          id: 'd2',
          entityId: 'dep-done',
          name: 'download',
          state: 'TERMINATED',
        },
      ],
    });
    await resolveLatestRecord(environment, []);

    expect(
      screen.getByText('session.WaitingForDependencies'),
    ).toBeInTheDocument();
    // The "Depends on" field below links the same session in the drawer.
    expect(
      screen
        .getAllByRole('link', { name: 'prepare' })
        .map((link) => link.getAttribute('href')),
    ).toContain('/project/default/session/dep-running');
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
