/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import TableQuery from '../../__generated__/DeploymentAddressTableQuery.graphql';
import { BAIApp } from '../../app-shim';
import DeploymentDetailPage from './DeploymentDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The addresses tab of the deployment detail page. The cards are stubs. */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    isManagerVersionCompatibleWith: () => false,
  }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ email: 'me@backend.ai' }, vi.fn()],
}));
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'default' }),
}));
vi.mock('../../hooks/useWebUIMenuItems', () => ({
  getPathFromMenuKey: () => '/start',
  useWebUIMenuItems: () => ({ firstAvailableMenuItem: null }),
}));
vi.mock('./components/DeploymentLogButton', () => ({ default: () => null }));

interface Address {
  fieldId: string;
  url: string | null;
  state: 'PENDING' | 'APPLIED' | 'FAILED' | 'RELEASING';
  targetPort?: number | null;
  failureReason?: string | null;
}

const ADDRESSES: Address[] = [
  {
    fieldId: 'address-1',
    url: 'https://qwen3.apps.example.com',
    state: 'APPLIED',
    targetPort: 8000,
  },
  {
    fieldId: 'address-2',
    url: null,
    state: 'FAILED',
    failureReason: 'The group has no domain.',
  },
];

const tabData = (addresses: Address[]) => {
  const page = { totalCount: addresses.length };
  return {
    data: {
      deployment: {
        id: 'deployment-node-id',
        ingressFrontends: {
          ...page,
          items: addresses.map((address) => ({
            targetPort: null,
            failureReason: null,
            ingressGatewayGroupName: 'default-auth',
            ingressGatewayGroupPurpose: 'AUTHENTICATED',
            ...address,
          })),
        },
        all: page,
        settling: {
          totalCount: addresses.filter((address) =>
            ['PENDING', 'RELEASING'].includes(address.state),
          ).length,
        },
      },
    },
  };
};

const PATH = '/project/default/deployments/deployment-0000';

const renderPage = (url = `${PATH}?tab=addresses`) => {
  window.history.replaceState(null, '', url);
  const environment = createMockEnvironment();
  // A read again goes to the network directly, past the mock's operation list.
  const execute = vi.spyOn(environment.getNetwork(), 'execute');
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        id: 'deployment-node-id',
        name: 'my-deployment',
        state: 'READY',
        desiredState: null,
        managedBy: 'MODEL_DEPLOYMENT',
        projectId: 'project-id',
        openToPublic: true,
        url: 'https://endpoint.example',
        currentRevisionId: 'revision-1',
        targetRevisionId: 'revision-1',
        creator: { email: 'me@backend.ai' },
        project: { name: 'vision' },
        runningReplicas: { totalCount: 1 },
        accessTokens: { totalCount: 1 },
        ingressFrontends: { totalCount: 2 },
      }),
    }),
  );
  const router = createBrowserRouter(
    [
      '/project/:projectName/deployments/:deploymentId',
      '/admin/deployments/:deploymentId',
    ].map((path) => ({
      path,
      element: (
        <Suspense fallback={null}>
          <DeploymentDetailPage />
        </Suspense>
      ),
    })),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <BAIApp>
          <RouterProvider router={router} useTransitions={false} />
        </BAIApp>
      </NuqsAdapter>
    </RelayEnvironmentProvider>,
  );
  const pending = (name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.params.name === name);
  const answer = async (
    name: string,
    payload: ReturnType<typeof tabData> | Error,
  ) => {
    let operation: OperationDescriptor | undefined;
    await waitFor(() => {
      operation = pending(name)[0];
      expect(operation).toBeDefined();
    });
    await act(async () => {
      if (payload instanceof Error) {
        environment.mock.reject(operation!, payload);
      } else {
        environment.mock.resolve(operation!, payload);
      }
    });
  };
  const reads = () =>
    execute.mock.calls.filter(
      ([params]) => params.name === 'DeploymentAddressTableQuery',
    ).length;
  const answerReread = async (payload: object | Error) => {
    await act(async () => {
      if (payload instanceof Error) {
        environment.mock.reject(TableQuery, payload);
      } else {
        environment.mock.resolve(TableQuery, payload as never);
      }
    });
  };
  return { environment, pending, answer, reads, answerReread };
};

const rowOf = (text: string | RegExp) =>
  within(screen.getByRole('row', { name: text }));

describe('DeploymentDetailPage addresses tab', () => {
  it('shows the card title while the table is read', async () => {
    const { pending } = renderPage();

    await waitFor(() =>
      expect(pending('DeploymentAddressTableQuery')).toHaveLength(1),
    );
    expect(
      screen.getByRole('heading', { name: 'ingressGatewayGroup.Addresses' }),
    ).toBeInTheDocument();
  });

  it('shows every address, with the reason of a failed one', async () => {
    const { answer } = renderPage();
    await answer('DeploymentAddressTableQuery', tabData(ADDRESSES));

    expect(
      rowOf(/qwen3\.apps\.example\.com/).getByText('8000'),
    ).toBeInTheDocument();
    const failed = rowOf(/ingressGatewayGroup\.NoAddress/);
    expect(
      failed.getByText('ingressGatewayGroup.State_FAILED'),
    ).toBeInTheDocument();
    expect(failed.getByText('The group has no domain.')).toBeInTheDocument();
    expect(
      failed.getByText('appAddress.FirstPortOfRevision'),
    ).toBeInTheDocument();
  });

  it.each([PATH, '/admin/deployments/deployment-0000'])(
    'links to the address in the project of the deployment (%s)',
    async (path) => {
      const { answer } = renderPage(`${path}?tab=addresses`);
      await answer('DeploymentAddressTableQuery', tabData(ADDRESSES));

      expect(
        screen.getByRole('link', { name: 'https://qwen3.apps.example.com' }),
      ).toHaveAttribute('href', '/project/vision/app-addresses/address-1');
      expect(
        screen.getByRole('link', { name: 'ingressGatewayGroup.NoAddress' }),
      ).toHaveAttribute('href', '/project/vision/app-addresses/address-2');
    },
  );
});

describe('DeploymentDetailPage addresses polling', () => {
  const advance = (ms: number) =>
    act(() => vi.advanceTimersByTimeAsync(ms) as unknown as Promise<void>);
  const NAME = 'DeploymentAddressTableQuery';
  const PENDING = tabData([{ ...ADDRESSES[0], state: 'PENDING' }]);

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reads again while an address is pending, and stops once it is applied', async () => {
    const { answer, reads, answerReread } = renderPage();
    await answer(NAME, PENDING);
    expect(
      screen.getByText('ingressGatewayGroup.State_PENDING'),
    ).toBeInTheDocument();
    const first = reads();

    await advance(5_000);
    expect(reads()).toBe(first + 1);
    await answerReread(tabData([ADDRESSES[0]]));
    expect(
      screen.getByText('ingressGatewayGroup.State_APPLIED'),
    ).toBeInTheDocument();

    await advance(10_000);
    expect(reads()).toBe(first + 1);
  });

  it.each([
    ['a failed request', new Error('offline')],
    [
      'a field error',
      {
        data: { deployment: null },
        errors: [{ message: 'denied', path: ['deployment'] }],
      },
    ],
  ])('keeps the page after %s and reads again', async (_name, failure) => {
    const { answer, reads, answerReread } = renderPage();
    await answer(NAME, PENDING);
    const first = reads();

    await advance(5_000);
    await answerReread(failure);
    expect(screen.getByText('my-deployment')).toBeInTheDocument();
    expect(
      screen.getByText('ingressGatewayGroup.State_PENDING'),
    ).toBeInTheDocument();

    await advance(5_000);
    expect(reads()).toBe(first + 2);
  });
});
