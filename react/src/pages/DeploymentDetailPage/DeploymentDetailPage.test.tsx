/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import DeploymentDetailPage from './DeploymentDetailPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the page-decided project context (ADR-0001, FR-3413).
 *
 * DeploymentDetailPage serves three URL spaces; the PAGE decides the project
 * context. On the super-admin URL space (`null`): no project-mismatch alert,
 * no switch-project shortcut, and the Add-revision CTA is NOT suppressed —
 * even when the ambient decoy differs from the deployment's project. On
 * general routes the narrowed ambient keeps today's behavior. External
 * behavior only: rendered output + the props handed to the section cards.
 */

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

vi.mock('../../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      isManagerVersionCompatibleWith: () => false,
    }),
    useWebUINavigate: () => vi.fn(),
  };
});

vi.mock('../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/backendai')>();
  return {
    ...originalModule,
    useCurrentUserInfo: () => [{ email: 'me@backend.ai' }, vi.fn()],
  };
});

// Decoy ambient project: differs from the deployment's project, so on the
// admin URL space any leak of ambient-derived mismatch logic would render
// the alert / suppress the CTA — and fail the assertions below.
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
  };
});

// Route derivation is covered by useIsProjectAgnosticPage.test.tsx; pinned
// per scenario here.
let mockIsProjectAgnosticPage = false;
vi.mock('../../hooks/useIsProjectAgnosticPage', async (importOriginal) => {
  const originalModule =
    await importOriginal<
      typeof import('../../hooks/useIsProjectAgnosticPage')
    >();
  return {
    ...originalModule,
    useIsProjectAgnosticPage: () => mockIsProjectAgnosticPage,
  };
});

vi.mock('../../hooks/useRouteScope', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/useRouteScope')>();
  return {
    ...originalModule,
    useProjectPath: () => (path: string) => `/${path}`,
    useActiveProjectName: () => 'ambient-project-name',
    useRouteScope: () => 'project',
  };
});

vi.mock('../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

vi.mock('../../hooks/useWebUIMenuItems', () => ({
  getPathFromMenuKey: () => '/start',
  useWebUIMenuItems: () => ({ firstAvailableMenuItem: null }),
}));

// Section cards/modals are stubbed probes — their internals have their own
// tests; this test asserts what the PAGE decides and hands down.
vi.mock('./components/DeploymentBasicInfoCard', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-basic-info-card' }),
  };
});
vi.mock('./components/DeploymentRevisionCard', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-revision-card' }),
  };
});
vi.mock('./components/ModelDeploymentSummary', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-model-summary' }),
  };
});
vi.mock('./components/GeneralDeploymentSummary', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-general-summary' }),
  };
});
vi.mock('./components/DeploymentLogButton', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-log-button' }),
  };
});
vi.mock('./components/DeploymentReplicasCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-replicas-card',
        'data-project-id': props.project?.id ?? '',
      }),
  };
});
vi.mock('./components/DeploymentAutoScalingCard', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-auto-scaling-card' }),
  };
});
vi.mock('./components/DeploymentAccessTokensCard', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-access-tokens-card' }),
  };
});
vi.mock('../../components/DeploymentAddRevisionModal', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-add-revision-modal' }),
  };
});
vi.mock('../../components/DeploymentRevisionDetailDrawer', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-revision-drawer' }),
  };
});
vi.mock('./components/SwitchToProjectButton', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', {
        'data-testid': 'mock-switch-to-project-button',
      }),
  };
});

const renderPage = (deploymentOverrides: Record<string, any> = {}) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation: any) =>
    MockPayloadGenerator.generate(operation, {
      Deployment: () => ({
        id: btoa('Deployment:deployment-0000'),
        name: 'test-deployment',
        state: 'READY',
        projectId: 'deployment-project-id',
        openToPublic: true,
        url: 'https://endpoint.example',
        replicaCount: 1,
        desiredReplicaCount: 1,
        runningReplicas: { totalCount: 1 },
        accessTokens: { totalCount: 1 },
        currentRevisionId: 'revision-1',
        targetRevisionId: 'revision-1',
        creator: { email: 'me@backend.ai' },
        ...deploymentOverrides,
      }),
    }),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NuqsTestingAdapter>
        <RelayEnvironmentProvider environment={environment}>
          <MemoryRouter initialEntries={['/deployments/deployment-0000']}>
            <>
              <Suspense fallback={null}>
                <Routes>
                  <Route
                    path="/deployments/:deploymentId"
                    element={<DeploymentDetailPage />}
                  />
                </Routes>
              </Suspense>
            </>
          </MemoryRouter>
        </RelayEnvironmentProvider>
      </NuqsTestingAdapter>
    </QueryClientProvider>,
  );
};

const addRevisionButton = () =>
  screen.getByRole('button', { name: /deployment\.AddRevision$/ });

describe('DeploymentDetailPage project context (ADR-0001, FR-3413)', () => {
  beforeEach(() => {
    mockIsProjectAgnosticPage = false;
  });

  it('admin URL space (null): no mismatch alert, no switch-project shortcut, Add-revision CTA not suppressed', async () => {
    mockIsProjectAgnosticPage = true;
    renderPage();

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    // The deployment belongs to a different project than the ambient decoy,
    // but on the admin URL space there is no project context to mismatch.
    expect(
      screen.queryByText('deployment.NotInProject'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-switch-to-project-button'),
    ).not.toBeInTheDocument();
    expect(addRevisionButton()).not.toHaveAttribute('aria-disabled');
    // The replica drawer gets `null` too — no mismatch alert inside it.
    expect(screen.getByTestId('mock-replicas-card')).toHaveAttribute(
      'data-project-id',
      '',
    );
  });

  it('general URL space (narrowed ambient): mismatch alert + switch shortcut + suppressed CTA, exactly as today', async () => {
    renderPage();

    expect(
      await screen.findByText('deployment.NotInProject'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('mock-switch-to-project-button'),
    ).toBeInTheDocument();
    // Disabled AND told why — not just disabled (FR-3737).
    expect(addRevisionButton()).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByText('deployment.AddRevisionDisabledProjectMismatch'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('mock-replicas-card')).toHaveAttribute(
      'data-project-id',
      'ambient-project-id',
    );
  });
});

describe('DeploymentDetailPage private-deployment banner (FR-3737)', () => {
  const PRIVATE_DEPLOYMENT_WITHOUT_TOKENS = {
    openToPublic: false,
    url: 'https://endpoint.example',
    accessTokens: { totalCount: 0 },
  };
  const addAccessTokenButton = () =>
    screen.getByRole('button', { name: /deployment\.AddAccessToken/ });

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it("names the ownership reason, matching the Access Tokens card's guard", async () => {
    renderPage({
      ...PRIVATE_DEPLOYMENT_WITHOUT_TOKENS,
      creator: { email: 'someone-else@backend.ai' },
    });

    const button = await waitFor(addAccessTokenButton);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByText('deployment.accessToken.OnlyOwnerCanManage'),
    ).toBeInTheDocument();
  });

  it('carries no reason for the deployment owner', async () => {
    renderPage(PRIVATE_DEPLOYMENT_WITHOUT_TOKENS);

    const button = await waitFor(addAccessTokenButton);
    expect(button).not.toHaveAttribute('aria-disabled');
  });
});

describe('DeploymentDetailPage no-revision banner', () => {
  const NO_REVISION = { currentRevisionId: null, targetRevisionId: null };

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it('offers adding a revision to a deployment that has none', async () => {
    renderPage(NO_REVISION);

    expect(
      await screen.findByText('deployment.NoCurrentRevisionDeployed'),
    ).toBeInTheDocument();
  });

  it('hides the banner while the first revision is being applied', async () => {
    renderPage({ currentRevisionId: null, targetRevisionId: 'revision-1' });

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.NoCurrentRevisionDeployed'),
    ).not.toBeInTheDocument();
  });

  it('hides the banner once a termination is requested, before the state moves', async () => {
    renderPage({ ...NO_REVISION, state: 'READY', desiredState: 'TERMINATED' });

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.NoCurrentRevisionDeployed'),
    ).not.toBeInTheDocument();
  });

  it('hides the banner once the deployment is terminating', async () => {
    renderPage({ ...NO_REVISION, state: 'TERMINATING' });

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.NoCurrentRevisionDeployed'),
    ).not.toBeInTheDocument();
  });
});

describe('DeploymentDetailPage by deployment kind (ADR 0065)', () => {
  const chatButton = () =>
    screen.queryByRole('button', { name: /deployment\.StartChatTest/ });

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it('shows the model and endpoint, and starts a chat, for a model deployment', async () => {
    renderPage({ managedBy: 'MODEL_DEPLOYMENT' });

    expect(await screen.findByTestId('mock-model-summary')).toBeInTheDocument();
    expect(chatButton()).toBeInTheDocument();
    expect(screen.queryByTestId('mock-general-summary')).toBeNull();
    expect(screen.queryByTestId('mock-log-button')).toBeNull();
  });

  it('offers no chat while a model deployment is not ready', async () => {
    renderPage({ managedBy: 'MODEL_DEPLOYMENT', state: 'DEPLOYING' });

    expect(await screen.findByTestId('mock-model-summary')).toBeInTheDocument();
    expect(chatButton()).toBeNull();
  });

  it('shows what runs and the logs, with no model or chat, for a general deployment', async () => {
    renderPage({ managedBy: null });

    expect(
      await screen.findByTestId('mock-general-summary'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('mock-log-button')).toBeInTheDocument();
    expect(screen.queryByTestId('mock-model-summary')).toBeNull();
    expect(chatButton()).toBeNull();
  });
});

describe('DeploymentDetailPage Add revision window', () => {
  const WITH_MODEL = {
    runtimeVariantId: 'variant-id',
    modelDefinition: null,
    modelMountConfig: { vfolderId: 'folder-id' },
  };
  const WITHOUT_MODEL = {
    runtimeVariantId: null,
    modelDefinition: null,
    modelMountConfig: null,
  };

  beforeAll(() => {
    // The general window's image list reads this file.
    vi.stubGlobal('fetch', () =>
      Promise.resolve({
        json: () => Promise.resolve({ imageInfo: {}, tagAlias: {} }),
      }),
    );
  });
  afterAll(() => {
    vi.unstubAllGlobals();
  });

  const clickAddRevision = async (overrides: Record<string, any>) => {
    mockIsProjectAgnosticPage = true;
    renderPage(overrides);
    await screen.findByText('test-deployment');
    await userEvent.setup().click(addRevisionButton());
  };

  it.each([
    [
      'a model deployment',
      { managedBy: 'MODEL_DEPLOYMENT', currentRevision: WITH_MODEL },
    ],
    [
      'a model deployment not yet moved',
      { managedBy: null, currentRevision: WITH_MODEL },
    ],
  ])('opens the model window for %s', async (_label, overrides) => {
    await clickAddRevision(overrides);

    expect(
      await screen.findByTestId('mock-add-revision-modal'),
    ).toBeInTheDocument();
  });

  it.each([
    ['a general deployment', { currentRevision: WITHOUT_MODEL }],
    [
      'a deployment with no revision',
      { currentRevision: null, targetRevision: null },
    ],
  ])('opens the general window for %s', async (_label, overrides) => {
    await clickAddRevision({ managedBy: null, ...overrides });

    expect(
      await screen.findByRole('textbox', { name: 'deployment.StartCommand' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-add-revision-modal'),
    ).not.toBeInTheDocument();
  });
});
