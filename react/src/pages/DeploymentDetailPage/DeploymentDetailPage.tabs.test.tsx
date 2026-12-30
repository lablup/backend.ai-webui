/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import DeploymentDetailPage from './DeploymentDetailPage';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/**
 * The detail page is split into tabs: what each tab holds, how the page opens
 * one (address, banner, new revision, hash link) and what keeps polling on a
 * tab that does not mount the basic info card. The cards are stubs.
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
  default: (props: { autoUpdateDelay: number | null }) => (
    <div
      data-testid="basic-info-card"
      data-auto-update-delay={String(props.autoUpdateDelay)}
    />
  ),
}));
vi.mock('./components/DeploymentRevisionCard', () => ({
  default: (props: { revisionCardRef: React.Ref<HTMLDivElement> }) => (
    <div data-testid="revision-card" ref={props.revisionCardRef} />
  ),
}));
vi.mock('./components/DeploymentReplicasCard', () => ({
  default: () => <div data-testid="replicas-card" />,
}));
vi.mock('./components/DeploymentAutoScalingCard', () => ({
  default: () => <div data-testid="auto-scaling-card" />,
}));
vi.mock('./components/DeploymentAddressesTab', () => ({
  default: () => <div data-testid="addresses-tab" />,
}));
vi.mock('./components/DeploymentAccessTokensCard', () => ({
  default: (props: { cardRef: React.Ref<HTMLDivElement> }) => (
    <div data-testid="access-tokens-card" ref={props.cardRef} />
  ),
}));
vi.mock('./components/ModelDeploymentSummary', () => ({
  default: () => <div data-testid="model-summary" />,
}));
vi.mock('./components/GeneralDeploymentSummary', () => ({
  default: () => <div data-testid="general-summary" />,
}));
vi.mock('./components/DeploymentLogButton', () => ({ default: () => null }));
const revisionModalStub = (props: {
  open: boolean;
  onRequestClose: (success: boolean) => void;
}) => (
  <button type="button" onClick={() => props.onRequestClose(true)}>
    {props.open ? 'save revision' : 'closed'}
  </button>
);
vi.mock('../../components/DeploymentAddRevisionModal', () => ({
  default: (props: Parameters<typeof revisionModalStub>[0]) =>
    revisionModalStub(props),
}));
vi.mock('../DeploymentListPage/components/GeneralDeploymentModal', () => ({
  default: (props: Parameters<typeof revisionModalStub>[0]) =>
    revisionModalStub(props),
}));
vi.mock('../../components/DeploymentRevisionDetailDrawer', () => ({
  default: () => null,
}));

const scrolled: Array<string | null> = [];

const renderPage = (
  url: string,
  deploymentOverrides: Record<string, unknown> = {},
) => {
  window.history.replaceState(null, '', url);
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
        openToPublic: true,
        url: 'https://endpoint.example',
        replicaCount: 1,
        desiredReplicaCount: 1,
        runningReplicas: { totalCount: 1 },
        accessTokens: { totalCount: 1 },
        ingressFrontends: { totalCount: 3 },
        currentRevisionId: 'revision-1',
        targetRevisionId: 'revision-1',
        creator: { email: 'me@backend.ai' },
        ...deploymentOverrides,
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
  const requested = (name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.params.name === name)
      .length;
  const answerPage = () =>
    act(() => environment.mock.resolveMostRecentOperation(resolvePage));
  return { requested, router, answerPage };
};

const PATH = '/deployments/deployment-0000';
const CARDS = [
  'model-summary',
  'general-summary',
  'basic-info-card',
  'access-tokens-card',
  'revision-card',
  'replicas-card',
  'auto-scaling-card',
  'addresses-tab',
];
const shownCards = () => CARDS.filter((id) => screen.queryByTestId(id));
const tab = (name: string) =>
  screen.getByRole('button', { name: `deployment.tab.${name}` });
const tabParam = () => new URLSearchParams(window.location.search).get('tab');

beforeEach(() => {
  scrolled.length = 0;
  Element.prototype.scrollIntoView = function (this: Element) {
    scrolled.push(this.getAttribute('data-testid'));
  };
});

describe('DeploymentDetailPage tabs', () => {
  it.each([
    ['MODEL_DEPLOYMENT', 'model-summary'],
    [null, 'general-summary'],
  ])(
    'holds every card in one of the tabs (managedBy %s)',
    async (managedBy, summary) => {
      renderPage(PATH, { managedBy });
      const user = userEvent.setup();
      await screen.findByText('my-deployment');

      expect(shownCards()).toEqual([
        summary,
        'basic-info-card',
        'access-tokens-card',
      ]);
      await user.click(tab('Revision'));
      expect(shownCards()).toEqual(['revision-card']);
      await user.click(tab('Replicas'));
      expect(shownCards()).toEqual(['replicas-card']);
      await user.click(tab('AutoScaling'));
      expect(shownCards()).toEqual(['auto-scaling-card']);
      expect(tabParam()).toBe('auto-scaling');
      const addresses = screen.getByRole('button', {
        name: /ingressGatewayGroup\.Addresses/,
      });
      expect(addresses).toHaveTextContent('3');
      await user.click(addresses);
      expect(shownCards()).toEqual(['addresses-tab']);
      expect(screen.getByText('my-deployment')).toBeInTheDocument();
      expect(tabParam()).toBe('addresses');
    },
  );

  it('opens the tab of the address', async () => {
    renderPage(`${PATH}?tab=replicas`);

    expect(await screen.findByTestId('replicas-card')).toBeInTheDocument();
  });

  it('opens the overview for an unknown tab', async () => {
    renderPage(`${PATH}?tab=nope`);

    expect(await screen.findByTestId('basic-info-card')).toBeInTheDocument();
  });

  it('adds no history entry when the open tab is picked again', async () => {
    renderPage(`${PATH}?tab=replicas`);
    await screen.findByTestId('replicas-card');
    const entries = window.history.length;

    await userEvent.setup().click(tab('Replicas'));

    expect(window.history.length).toBe(entries);
  });

  it('starts over with the tabs of another deployment', async () => {
    const { router, answerPage } = renderPage(
      `${PATH}?tab=revisions&rvFilter=abc`,
    );
    const user = userEvent.setup();
    await screen.findByTestId('revision-card');

    await act(() => router.navigate('/deployments/deployment-1111'));
    await answerPage();
    await user.click(tab('Revision'));

    expect(window.location.search).toBe('?tab=revisions');
  });

  it('keeps the location state, which holds the list address', async () => {
    const { router } = renderPage(PATH);
    await screen.findByTestId('basic-info-card');
    const state = { listHref: '/deployments?rvFilter=abc' };
    await act(() => router.navigate(PATH, { replace: true, state }));

    await userEvent.setup().click(tab('Replicas'));

    expect(router.state.location.state).toEqual(state);
  });

  it('leaves the keys of a tab behind and restores them', async () => {
    renderPage(`${PATH}?tab=revisions&rvFilter=abc`);
    const user = userEvent.setup();
    await screen.findByTestId('revision-card');

    await user.click(tab('Replicas'));
    expect(window.location.search).toBe('?tab=replicas');

    await user.click(tab('Revision'));
    expect(window.location.search).toBe('?tab=revisions&rvFilter=abc');
  });
});

describe('DeploymentDetailPage banner and new revision', () => {
  it('opens the overview, the token window and its card from another tab', async () => {
    renderPage(`${PATH}?tab=replicas`, {
      openToPublic: false,
      accessTokens: { totalCount: 0 },
    });

    await userEvent.setup().click(
      await screen.findByRole('button', {
        name: /deployment\.AddAccessToken/,
      }),
    );

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'deployment.accessToken.Expiration',
    );
    expect(screen.getByTestId('access-tokens-card')).toBeInTheDocument();
    expect(tabParam()).toBe('overview');
    await waitFor(() => expect(scrolled).toContain('access-tokens-card'));
  });

  it('opens the revisions tab and scrolls to its card after a new revision', async () => {
    renderPage(PATH);
    const user = userEvent.setup();
    await screen.findByText('my-deployment');

    await user.click(
      screen.getByRole('button', { name: /deployment\.AddRevision$/ }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'save revision' }),
    );
    expect(await screen.findByTestId('revision-card')).toBeInTheDocument();
    expect(tabParam()).toBe('revisions');
    await waitFor(() => expect(scrolled).toEqual(['revision-card']));
  });
});

describe('DeploymentDetailPage hash links', () => {
  it.each([
    ['#revisions', 'revision-card', 'revisions'],
    ['#access-tokens', 'access-tokens-card', 'overview'],
  ])(
    'opens and marks the section of %s over ?tab, until a tab is picked',
    async (hash, card, hashTab) => {
      renderPage(`${PATH}?tab=auto-scaling${hash}`);

      expect(await screen.findByTestId(card)).toHaveAttribute(
        'data-deployment-arrival',
      );
      await waitFor(() => expect(tabParam()).toBe(hashTab));
      expect(window.location.hash).toBe(hash);

      await userEvent.setup().click(tab('Replicas'));

      expect(screen.getByTestId('replicas-card')).toBeInTheDocument();
      expect(screen.queryByTestId(card)).not.toBeInTheDocument();
      expect(window.location.hash).toBe('');
      expect(tabParam()).toBe('replicas');
    },
  );
});

describe('DeploymentDetailPage refresh on the tabs', () => {
  const ROLLING = { targetRevisionId: 'revision-2' };
  const pageQueries = 'DeploymentDetailPageQuery';
  const advance = (ms: number) =>
    act(() => vi.advanceTimersByTimeAsync(ms) as unknown as Promise<void>);

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('polls a rollout on a tab without the basic info card', async () => {
    const { requested } = renderPage(`${PATH}?tab=replicas`, ROLLING);
    await screen.findByTestId('replicas-card');

    await advance(5_000);

    expect(requested(pageQueries)).toBe(1);
  });

  it('leaves the rollout poll to the basic info card on the overview', async () => {
    const { requested } = renderPage(PATH, ROLLING);
    expect(await screen.findByTestId('basic-info-card')).toHaveAttribute(
      'data-auto-update-delay',
      '5000',
    );

    await advance(5_000);

    expect(requested(pageQueries)).toBe(0);
  });

  it('polls a termination on any tab', async () => {
    const { requested } = renderPage(`${PATH}?tab=auto-scaling`, {
      state: 'TERMINATING',
    });
    await screen.findByTestId('auto-scaling-card');

    await advance(2_000);

    expect(requested('useDeploymentStatusPollingQuery')).toBe(1);
  });
});
