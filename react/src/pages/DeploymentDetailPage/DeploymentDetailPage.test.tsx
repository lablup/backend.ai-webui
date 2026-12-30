/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import DeploymentDetailPage from './DeploymentDetailPage';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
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

const mockNavigate = vi.fn();
vi.mock('../../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      isManagerVersionCompatibleWith: () => false,
    }),
    useWebUINavigate: () => mockNavigate,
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
vi.mock('./components/DeploymentHeaderActions', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-header-actions',
        'data-auto-update-delay': props.autoUpdateDelay ?? '',
      }),
  };
});
vi.mock('./components/DeploymentSummaryCard', async () => {
  const React = await import('react');
  return {
    default: () =>
      React.createElement('div', { 'data-testid': 'mock-summary-card' }),
  };
});
vi.mock('./components/DeploymentRevisionCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-revision-card',
        'data-add-revision-disabled-reason':
          props.addRevisionDisabledReason ?? '',
      }),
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
vi.mock('./components/DeploymentEventsCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-events-card',
        'data-deployment-id': props.deploymentId,
      }),
  };
});
vi.mock('./components/DeploymentRecentReplicasCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('button', {
        'data-testid': 'mock-recent-replicas-card',
        'data-project-id': props.project?.id ?? '',
        onClick: props.onViewAll,
      }),
  };
});
vi.mock('./components/DeploymentStartupDiagnosisCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        ref: props.cardRef,
        'data-testid': 'mock-startup-diagnosis-card',
        'data-revision-id': props.revision.fieldId,
        'data-revision-number': props.revision.revisionNumber,
        'data-add-revision-disabled-reason':
          props.addRevisionDisabledReason ?? '',
      }),
  };
});
vi.mock('./components/DeploymentMetricsCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-metrics-card',
        'data-deployment-id': props.deploymentId,
      }),
  };
});
let mockAutoScalingCardError: Error | null = null;
vi.mock('./components/DeploymentAutoScalingCard', async () => {
  const React = await import('react');
  return {
    default: () => {
      if (mockAutoScalingCardError) throw mockAutoScalingCardError;
      return React.createElement('div', {
        'data-testid': 'mock-auto-scaling-card',
      });
    },
  };
});
vi.mock('./components/DeploymentAccessTokensCard', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement(
        'div',
        {
          'data-testid': 'mock-access-tokens-card',
          'data-create-open': String(!!props.isCreateModalOpen),
        },
        React.createElement(
          'button',
          { type: 'button', onClick: () => props.onTokensChange?.() },
          'mock-tokens-change',
        ),
      ),
  };
});
vi.mock('./components/DeploymentAddRevisionModal', async () => {
  const React = await import('react');
  const { usePreloadedQuery } = await import('react-relay');
  const { default: query } =
    await import('../../__generated__/DeploymentAddRevisionModalPresetCountQuery.graphql');
  const MockAddRevisionModal = (props: any) => {
    const data = usePreloadedQuery<any>(query, props.queryRef);
    return props.open
      ? React.createElement(
          'button',
          {
            'data-testid': 'mock-add-revision-modal',
            'data-preset-count': String(data.deploymentRevisionPresets?.count),
            onClick: () => props.onRequestClose(),
          },
          'close',
        )
      : null;
  };
  return {
    DeploymentAddRevisionQuery: query,
    default: MockAddRevisionModal,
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

const renderPage = (
  deploymentOverrides: Record<string, any> = {},
  locationState: unknown = null,
  { search = '', hash = '' }: { search?: string; hash?: string } = {},
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation: any) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        id: btoa('ModelDeployment:deployment-0000'),
        metadata: {
          name: 'test-deployment',
          status: 'READY',
          projectId: 'deployment-project-id',
        },
        networkAccess: {
          openToPublic: true,
          endpointUrl: 'https://endpoint.example',
        },
        replicaState: { desiredReplicaCount: 1 },
        runningReplicas: { count: 1 },
        accessTokens: { count: 1 },
        currentRevision: { id: 'revision-1' },
        deployingRevision: { id: 'revision-1' },
        creator: { basicInfo: { email: 'me@backend.ai' } },
        ...deploymentOverrides,
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/deployments/deployment-0000',
            search,
            hash,
            state: locationState,
          },
        ]}
      >
        <ErrorBoundary fallback={<div>page-error</div>}>
          <Suspense fallback={null}>
            <Routes>
              <Route
                path="/deployments/:deploymentId"
                element={<DeploymentDetailPage />}
              />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  return { environment };
};

describe('DeploymentDetailPage project context (ADR-0001, FR-3413)', () => {
  beforeEach(() => {
    mockIsProjectAgnosticPage = false;
  });

  it('admin URL space (null): no mismatch alert, no switch-project shortcut, Add-revision CTA not suppressed', async () => {
    mockIsProjectAgnosticPage = true;
    renderPage({}, null, { search: '?tab=revision' });

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    // The deployment belongs to a different project than the ambient decoy,
    // but on the admin URL space there is no project context to mismatch.
    expect(
      screen.queryByText('deployment.NotInProject'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-switch-to-project-button'),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('mock-revision-card')).toHaveAttribute(
      'data-add-revision-disabled-reason',
      '',
    );
  });

  it('admin URL space (null): the replica drawer gets no project either', async () => {
    mockIsProjectAgnosticPage = true;
    renderPage({}, null, { search: '?tab=monitoring' });

    expect(await screen.findByTestId('mock-replicas-card')).toHaveAttribute(
      'data-project-id',
      '',
    );
  });

  it('general URL space (narrowed ambient): mismatch alert + switch shortcut + suppressed CTA, exactly as today', async () => {
    renderPage({}, null, { search: '?tab=revision' });

    expect(
      await screen.findByText('deployment.NotInProject'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('mock-switch-to-project-button'),
    ).toBeInTheDocument();
    // Disabled AND told why — not just disabled (FR-3737).
    expect(screen.getByTestId('mock-revision-card')).toHaveAttribute(
      'data-add-revision-disabled-reason',
      'deployment.AddRevisionDisabledProjectMismatch',
    );
  });

  it('general URL space: the replica drawer gets the ambient project', async () => {
    renderPage({}, null, { search: '?tab=monitoring' });

    expect(await screen.findByTestId('mock-replicas-card')).toHaveAttribute(
      'data-project-id',
      'ambient-project-id',
    );
  });

  it('the Events tab hands the page project to its replica list', async () => {
    renderPage();
    expect(
      await screen.findByTestId('mock-recent-replicas-card'),
    ).toHaveAttribute('data-project-id', 'ambient-project-id');
  });

  it('admin URL space (null): the Events tab replica list gets no project', async () => {
    mockIsProjectAgnosticPage = true;
    renderPage();
    expect(
      await screen.findByTestId('mock-recent-replicas-card'),
    ).toHaveAttribute('data-project-id', '');
  });
});

describe('DeploymentDetailPage tabs (#12028, #12029)', () => {
  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it('shows the summary, the header actions and only the Events tab by default', async () => {
    renderPage();

    expect(await screen.findByTestId('mock-events-card')).toHaveAttribute(
      'data-deployment-id',
      'deployment-0000',
    );
    expect(screen.getByTestId('mock-recent-replicas-card')).toBeInTheDocument();
    expect(screen.getByTestId('mock-summary-card')).toBeInTheDocument();
    expect(screen.getByTestId('mock-header-actions')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'deployment.tab.Events' }),
    ).toHaveAttribute('aria-current', 'true');
    expect(screen.queryByTestId('mock-revision-card')).not.toBeInTheDocument();
    expect(screen.queryByTestId('mock-replicas-card')).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-basic-info-card'),
    ).not.toBeInTheDocument();
  });

  it("opens the Monitoring tab from the replica list's View all", async () => {
    renderPage();

    fireEvent.click(await screen.findByTestId('mock-recent-replicas-card'));

    expect(await screen.findByTestId('mock-replicas-card')).toBeInTheDocument();
    expect(screen.queryByTestId('mock-events-card')).not.toBeInTheDocument();
  });

  it('opens the Revision tab for a `#revisions` link', async () => {
    renderPage({}, null, { hash: '#revisions' });

    expect(await screen.findByTestId('mock-revision-card')).toBeInTheDocument();
    expect(screen.queryByTestId('mock-events-card')).not.toBeInTheDocument();
  });

  it('switches the section when another tab is chosen', async () => {
    renderPage();

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'deployment.BasicInformation',
      }),
    );

    expect(
      await screen.findByTestId('mock-basic-info-card'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('mock-events-card')).not.toBeInTheDocument();
  });

  it('shows the replicas and the serving metrics together in the Monitoring tab (#12052)', async () => {
    renderPage({}, null, { search: '?tab=monitoring' });

    expect(await screen.findByTestId('mock-replicas-card')).toBeInTheDocument();
    expect(screen.getByTestId('mock-metrics-card')).toHaveAttribute(
      'data-deployment-id',
      'deployment-0000',
    );
    expect(screen.queryByTestId('mock-revision-card')).not.toBeInTheDocument();
    const tab = (name: string) => screen.getByRole('button', { name });
    const monitoringTab = tab('deployment.tab.Monitoring');
    expect(monitoringTab).toHaveAttribute('aria-current', 'true');
    expect(
      tab('deployment.tab.Revision').compareDocumentPosition(monitoringTab),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      monitoringTab.compareDocumentPosition(tab('deployment.tab.AutoScaling')),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('opens the Access Tokens tab for an `#access-tokens` link', async () => {
    renderPage({}, null, { hash: '#access-tokens' });

    expect(
      await screen.findByTestId('mock-access-tokens-card'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('mock-events-card')).not.toBeInTheDocument();
  });

  it("clears one tab's error when another tab is chosen", async () => {
    mockAutoScalingCardError = new Error('auto-scaling list failed');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      renderPage({}, null, { search: '?tab=auto-scaling' });
      expect(
        await screen.findByRole('button', {
          name: 'deployment.tab.Monitoring',
        }),
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId('mock-auto-scaling-card'),
      ).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole('button', { name: 'deployment.tab.Monitoring' }),
      );

      expect(
        await screen.findByTestId('mock-replicas-card'),
      ).toBeInTheDocument();
    } finally {
      mockAutoScalingCardError = null;
      vi.mocked(console.error).mockRestore();
    }
  });

  it('refetches the page query after the Access Tokens tab changes the tokens', async () => {
    const { environment } = renderPage({}, null, {
      search: '?tab=access-tokens',
    });
    fireEvent.click(await screen.findByText('mock-tokens-change'));

    // The queued resolver answered the first load; the refetch stays pending.
    await waitFor(() =>
      expect(
        environment.mock
          .getAllOperations()
          .map((operation) => operation.request.node.params.name),
      ).toEqual(['DeploymentDetailPageQuery']),
    );
  });

  it('polls the page query outside a rollout too, so the summary follows the replicas', async () => {
    renderPage({}, null, { search: '?tab=basic-info' });

    expect(await screen.findByTestId('mock-header-actions')).toHaveAttribute(
      'data-auto-update-delay',
      '15000',
    );
  });

  it('keeps polling from the header while another revision is rolling out', async () => {
    renderPage({ deployingRevision: { id: 'revision-2' } }, null, {
      search: '?tab=basic-info',
    });

    expect(await screen.findByTestId('mock-header-actions')).toHaveAttribute(
      'data-auto-update-delay',
      '5000',
    );
  });
});

describe('DeploymentDetailPage private-deployment banner (FR-3737)', () => {
  const PRIVATE_DEPLOYMENT_WITHOUT_TOKENS = {
    networkAccess: {
      openToPublic: false,
      endpointUrl: 'https://endpoint.example',
    },
    accessTokens: { count: 0 },
  };
  const addAccessTokenButton = () =>
    screen.getByRole('button', { name: /deployment\.AddAccessToken/ });

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it('forgets the open create-token modal once the Access Tokens tab is left', async () => {
    renderPage(PRIVATE_DEPLOYMENT_WITHOUT_TOKENS, null, {
      search: '?tab=revision',
    });
    await screen.findByTestId('mock-revision-card');

    await userEvent.click(addAccessTokenButton());
    expect(
      await screen.findByTestId('mock-access-tokens-card'),
    ).toHaveAttribute('data-create-open', 'true');

    fireEvent.click(
      screen.getByRole('button', { name: 'deployment.tab.Revision' }),
    );
    await screen.findByTestId('mock-revision-card');
    fireEvent.click(
      screen.getByRole('button', { name: 'deployment.tab.AccessTokens' }),
    );
    expect(
      await screen.findByTestId('mock-access-tokens-card'),
    ).toHaveAttribute('data-create-open', 'false');
  });

  it("names the ownership reason, matching the Access Tokens card's guard", async () => {
    renderPage({
      ...PRIVATE_DEPLOYMENT_WITHOUT_TOKENS,
      creator: { basicInfo: { email: 'someone-else@backend.ai' } },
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

describe('DeploymentDetailPage first-revision prompt (#11499)', () => {
  const NO_REVISION = { currentRevision: null, deployingRevision: null };
  const JUST_CREATED = { offerFirstRevision: true };

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it('explains the revision right after creating a deployment, and closes on "Later"', async () => {
    renderPage(NO_REVISION, JUST_CREATED);

    expect(
      await screen.findByText('deployment.FirstRevisionPromptTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('deployment.FirstRevisionPromptWhatIsRevision'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'button.Later' }));
    await waitFor(() =>
      expect(
        screen.queryByText('deployment.FirstRevisionPromptTitle'),
      ).not.toBeInTheDocument(),
    );
  });

  it('stays closed when the page is opened without creating a deployment', async () => {
    renderPage(NO_REVISION);

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.FirstRevisionPromptTitle'),
    ).not.toBeInTheDocument();
  });

  it('stays closed when the deployment already has a revision', async () => {
    renderPage({}, JUST_CREATED);

    expect(await screen.findByText('test-deployment')).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.FirstRevisionPromptTitle'),
    ).not.toBeInTheDocument();
  });
});

describe('DeploymentDetailPage Add Revision preset count (#12566)', () => {
  const NO_REVISION = { currentRevision: null, deployingRevision: null };
  const settleCount = async (
    environment: RelayMockEnvironment,
    result: number | null | Error,
  ) => {
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.operation.name).toBe(
      'DeploymentAddRevisionModalPresetCountQuery',
    );
    await act(async () => {
      if (result instanceof Error) {
        environment.mock.reject(operation, result);
      } else {
        environment.mock.resolve(operation, {
          data: {
            deploymentRevisionPresets:
              result === null ? null : { count: result },
          },
        });
      }
    });
  };
  const expectPageWaiting = () => {
    expect(screen.getByText('test-deployment')).toBeVisible();
    expect(
      screen.queryByTestId('mock-add-revision-modal'),
    ).not.toBeInTheDocument();
  };

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
  });

  it.each([
    ['no presets', 0, '0'],
    ['presets', 3, '3'],
    ['a field the manager refused', null, 'undefined'],
  ] as const)(
    'keeps the banner button loading, then opens the modal with %s',
    async (_name, result, count) => {
      const { environment } = renderPage(NO_REVISION);
      const button = await screen.findByRole('button', {
        name: /deployment\.AddRevision/,
      });

      await act(async () => {
        fireEvent.click(button);
      });
      expect(button).toHaveAttribute('aria-busy', 'true');
      expectPageWaiting();

      await settleCount(environment, result);
      expect(
        await screen.findByTestId('mock-add-revision-modal'),
      ).toHaveAttribute('data-preset-count', count);
      expect(button).not.toHaveAttribute('aria-busy', 'true');
    },
  );

  it('sends a failed request to the error boundary above the modal', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const { environment } = renderPage(NO_REVISION);
    await act(async () => {
      fireEvent.click(
        await screen.findByRole('button', { name: /deployment\.AddRevision/ }),
      );
    });
    await settleCount(environment, new Error('count failed'));
    expect(await screen.findByText('page-error')).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('requests the count again on the next open', async () => {
    const { environment } = renderPage(NO_REVISION);
    const button = await screen.findByRole('button', {
      name: /deployment\.AddRevision/,
    });
    await act(async () => {
      fireEvent.click(button);
    });
    await settleCount(environment, 0);
    fireEvent.click(await screen.findByTestId('mock-add-revision-modal'));
    expect(
      screen.queryByTestId('mock-add-revision-modal'),
    ).not.toBeInTheDocument();

    await act(async () => {
      fireEvent.click(button);
    });
    expectPageWaiting();
    await settleCount(environment, 3);
    expect(
      await screen.findByTestId('mock-add-revision-modal'),
    ).toHaveAttribute('data-preset-count', '3');
  });

  it('keeps the first-revision prompt open and loading until the count arrives', async () => {
    const { environment } = renderPage(NO_REVISION, {
      offerFirstRevision: true,
    });
    const prompt = await screen.findByRole('dialog');
    const confirm = within(prompt).getByRole('button', {
      name: 'deployment.AddRevision',
    });

    await act(async () => {
      fireEvent.click(confirm);
    });
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    expectPageWaiting();

    await settleCount(environment, 0);
    expect(
      await screen.findByTestId('mock-add-revision-modal'),
    ).toHaveAttribute('data-preset-count', '0');
    expect(
      screen.queryByText('deployment.FirstRevisionPromptTitle'),
    ).not.toBeInTheDocument();
  });
});

describe('DeploymentDetailPage startup diagnosis (#12030)', () => {
  const NO_RUNNING_REPLICA = {
    runningReplicas: { count: 0 },
    currentRevision: { id: 'r6', fieldId: 'revision-6', revisionNumber: 6 },
    deployingRevision: { id: 'r7', fieldId: 'revision-7', revisionNumber: 7 },
  };
  const troubleshootButton = () =>
    screen.queryByRole('button', {
      name: 'deployment.startupDiagnosis.Troubleshoot',
    });

  beforeEach(() => {
    mockIsProjectAgnosticPage = true;
    mockNavigate.mockClear();
  });

  it('shows neither the diagnosis nor Troubleshoot while a replica runs', async () => {
    renderPage();

    expect(await screen.findByTestId('mock-events-card')).toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-startup-diagnosis-card'),
    ).not.toBeInTheDocument();
    expect(troubleshootButton()).not.toBeInTheDocument();
  });

  it('diagnoses the revision being deployed on the Events tab', async () => {
    renderPage(NO_RUNNING_REPLICA);

    const card = await screen.findByTestId('mock-startup-diagnosis-card');
    expect(card).toHaveAttribute('data-revision-id', 'revision-7');
    expect(card).toHaveAttribute('data-revision-number', '7');
    expect(
      screen.getByText('deployment.NoRunningReplicas'),
    ).toBeInTheDocument();
  });

  it('hands the diagnosis the reason Add Revision is disabled', async () => {
    mockIsProjectAgnosticPage = false;
    renderPage(NO_RUNNING_REPLICA);

    expect(
      await screen.findByTestId('mock-startup-diagnosis-card'),
    ).toHaveAttribute(
      'data-add-revision-disabled-reason',
      'deployment.AddRevisionDisabledProjectMismatch',
    );
  });

  it('falls back to the current revision when none is being deployed', async () => {
    renderPage({ ...NO_RUNNING_REPLICA, deployingRevision: null });

    expect(
      await screen.findByTestId('mock-startup-diagnosis-card'),
    ).toHaveAttribute('data-revision-number', '6');
  });

  it("the banner's Troubleshoot opens the Events tab at the diagnosis", async () => {
    renderPage(NO_RUNNING_REPLICA, null, { search: '?tab=monitoring' });

    await screen.findByTestId('mock-replicas-card');
    fireEvent.click(troubleshootButton()!);

    // The Events tab is named, so its own search and page come back with it.
    expect(mockNavigate).toHaveBeenCalledWith(
      { search: '?tab=events', hash: '#startup-diagnosis' },
      { replace: false },
    );
  });

  it('Troubleshoot pressed on the diagnosis itself adds no history entry', async () => {
    renderPage(NO_RUNNING_REPLICA, null, {
      search: '?evSearch=provision',
      hash: '#startup-diagnosis',
    });

    await screen.findByTestId('mock-startup-diagnosis-card');
    mockNavigate.mockClear();
    fireEvent.click(troubleshootButton()!);

    expect(mockNavigate).toHaveBeenCalledWith(
      { search: '?evSearch=provision', hash: '#startup-diagnosis' },
      { replace: true },
    );
  });

  it('a `#startup-diagnosis` link marks the diagnosis card for arrival', async () => {
    renderPage(NO_RUNNING_REPLICA, null, { hash: '#startup-diagnosis' });

    expect(
      await screen.findByTestId('mock-startup-diagnosis-card'),
    ).toHaveAttribute('data-deployment-arrival', 'pending');
  });
});
