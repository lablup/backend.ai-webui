/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import DeploymentDetailPage from './DeploymentDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/**
 * The token is shown once, so its window has to open even when the tab of the
 * access tokens card is left before the manager answers.
 */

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
vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useRouteScope')>()),
  useProjectPath: () => (path: string) => `/${path}`,
  useRouteScope: () => 'project',
}));
vi.mock('../../hooks/useWebUIMenuItems', () => ({
  getPathFromMenuKey: () => '/start',
  useWebUIMenuItems: () => ({ firstAvailableMenuItem: null }),
}));

vi.mock('./components/DeploymentBasicInfoCard', () => ({
  default: () => null,
}));
vi.mock('./components/DeploymentReplicasCard', () => ({
  default: () => <div data-testid="replicas-card" />,
}));
vi.mock('./components/ModelDeploymentSummary', () => ({
  default: () => null,
}));
vi.mock('./components/DeploymentLogButton', () => ({ default: () => null }));

const TOKEN = 'secret-token-value';

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
});

// Renders the page and leaves a token creation waiting for the manager.
const startTokenCreation = async () => {
  window.history.replaceState(null, '', '/deployments/deployment-0000');
  const environment = createMockEnvironment();
  const resolvePage = (operation: OperationDescriptor) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        id: 'deployment-node-id',
        name: 'my-deployment',
        state: 'READY',
        desiredState: null,
        managedBy: 'MODEL_DEPLOYMENT',
        projectId: 'project-id',
        url: 'https://endpoint.example',
        currentRevisionId: 'revision-1',
        targetRevisionId: 'revision-1',
        creator: { email: 'me@backend.ai' },
      }),
    });
  environment.mock.queueOperationResolver(resolvePage);
  const router = createBrowserRouter([
    {
      path: '/deployments/:deploymentId',
      element: (
        <Suspense fallback={null}>
          <DeploymentDetailPage />
        </Suspense>
      ),
    },
  ]);
  render(
    <RelayEnvironmentProvider environment={environment}>
      {/* As `App.tsx` sets the router up. */}
      <NuqsAdapter defaultOptions={{ shallow: false }}>
        <RouterProvider router={router} useTransitions={false} />
      </NuqsAdapter>
    </RelayEnvironmentProvider>,
  );
  const user = userEvent.setup();

  await user.click(
    await screen.findByRole('button', {
      name: /deployment\.accessToken\.Create/,
    }),
  );
  await user.click(
    within(await screen.findByRole('dialog')).getByRole('button', {
      name: 'deployment.accessToken.Create',
    }),
  );
  const mutation = await waitFor(() => {
    const found = environment.mock
      .getAllOperations()
      .find(
        (operation) =>
          operation.request.node.params.operationKind === 'mutation',
      );
    expect(found).toBeDefined();
    return found!;
  });

  const answerMutation = () =>
    act(() =>
      environment.mock.resolve(
        mutation,
        MockPayloadGenerator.generate(mutation, {
          CreateDeploymentAccessTokenPayload: () => ({ token: TOKEN }),
        }),
      ),
    );
  return { environment, router, resolvePage, user, answerMutation };
};

it('opens the token window after the tab is left mid-creation', async () => {
  const consoleSpies = (['log', 'info', 'warn', 'error', 'debug'] as const).map(
    (level) => vi.spyOn(console, level),
  );
  const { user, answerMutation } = await startTokenCreation();

  await user.click(
    screen.getByRole('button', { name: 'deployment.tab.Replicas' }),
  );
  expect(screen.getByTestId('replicas-card')).toBeInTheDocument();
  answerMutation();

  expect(await screen.findByText(TOKEN)).toBeInTheDocument();
  expect(window.location.href).not.toContain(TOKEN);
  expect(JSON.stringify({ ...localStorage })).not.toContain(TOKEN);
  expect(JSON.stringify({ ...sessionStorage })).not.toContain(TOKEN);
  expect(consoleSpies.flatMap((spy) => spy.mock.calls).join(' ')).not.toContain(
    TOKEN,
  );
});

it('leaves the token window behind with its deployment', async () => {
  const { environment, router, resolvePage, answerMutation } =
    await startTokenCreation();
  answerMutation();
  expect(await screen.findByText(TOKEN)).toBeInTheDocument();

  await act(() => router.navigate('/deployments/deployment-1111'));
  await act(() => environment.mock.resolveMostRecentOperation(resolvePage));

  expect(screen.queryByText(TOKEN)).not.toBeInTheDocument();
});
