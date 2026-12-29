/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import DeploymentListPage from './DeploymentListPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The create button of each tab, and the revision drawer over a refresh. */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    user_uuid: 'user-id',
    supports: () => true,
    isManagerVersionCompatibleWith: () => true,
  }),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('../../hooks/useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project' }),
  useCurrentScope: () => ({ user: { userIds: ['user-id'] } }),
}));

vi.mock('../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

vi.mock('../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => 'project',
  useProjectPath: () => (path: string) => `/${path}`,
}));

vi.mock('../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

vi.mock('../../components/FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({ generateFolderPath: () => '/folder' }),
}));

vi.mock(
  '../../components/SessionFormItems/ResourceAllocationFormItems',
  () => ({
    default: () => null,
    RESOURCE_ALLOCATION_INITIAL_FORM_VALUES: {},
    AUTOMATIC_DEFAULT_SHMEM: '64m',
  }),
);

vi.mock('../../components/DeploymentSettingModal', () => ({
  default: ({ open }: { open: boolean }) =>
    open ? <div data-testid="mock-model-create-modal" /> : null,
}));

vi.mock('./components/WebMCPDeploymentTools', () => ({
  default: () => null,
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIVFolderMountConfigInput: () => null,
  BAIScopedResourceGroupSelect: () => null,
  useSuspendedAutoMountedVFolders: () => ({ autoMountedFolders: [] }),
  useIsLabelableEntityType: () => false,
}));

vi.mock('../../hooks/useMountableStorageHosts', () => ({
  useMountableStorageHosts: () => [],
}));

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', () =>
    Promise.resolve({
      json: () => Promise.resolve({ imageInfo: {}, tagAlias: {} }),
    }),
  );
});

const renderAt = (url: string) => {
  const environment = createMockEnvironment();
  for (let i = 0; i < 20; i += 1) {
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        DeploymentPage: () => ({ totalCount: 0, items: [] }),
        ModelDeploymentPage: () => ({ totalCount: 0, items: [] }),
        JSON: () => ({}),
      }),
    );
  }
  render(
    <MemoryRouter initialEntries={[url]}>
      <NuqsTestingAdapter searchParams={url.split('?')[1] ?? ''}>
        <QueryClientProvider client={new QueryClient()}>
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>
              <DeploymentListPage />
            </Suspense>
          </RelayEnvironmentProvider>
        </QueryClientProvider>
      </NuqsTestingAdapter>
    </MemoryRouter>,
  );
};

describe('DeploymentListPage create button', () => {
  it('opens the general window on the general deployments tab', async () => {
    const user = userEvent.setup();
    renderAt('/deployments?tab=general');

    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.CreateGeneralDeployment',
      }),
    );

    expect(
      await screen.findByRole('textbox', { name: 'deployment.StartCommand' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-model-create-modal'),
    ).not.toBeInTheDocument();
  });

  it('opens the model window on the model deployments tab', async () => {
    const user = userEvent.setup();
    renderAt('/deployments');

    await user.click(
      await screen.findByRole('button', {
        name: 'deployment.CreateDeployment',
      }),
    );

    expect(
      await screen.findByTestId('mock-model-create-modal'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'deployment.StartCommand' }),
    ).not.toBeInTheDocument();
  });
});

describe('DeploymentListPage revision drawer', () => {
  it('keeps the model values of the clicked revision after a refresh', async () => {
    const user = userEvent.setup();
    let number = 1;
    const environment = createMockEnvironment();
    // Each operation reads the `number` of its time.
    for (let i = 0; i < 10; i += 1) {
      environment.mock.queueOperationResolver((operation) =>
        MockPayloadGenerator.generate(operation, {
          ModelDeploymentPage: () => ({
            totalCount: 1,
            items: [
              {
                id: 'model-deployment-id',
                currentRevision: {
                  id: `model-revision-${number}`,
                  runtimeVariant: {
                    id: `variant-${number}`,
                    name: `runtime-${number}`,
                    presets: { items: [] },
                  },
                },
                deployment: {
                  id: 'deployment-global-id',
                  managedBy: 'MODEL_DEPLOYMENT',
                  state: 'READY',
                  desiredState: 'READY',
                  targetRevisionId: null,
                  currentRevision: {
                    id: `revision-${number}`,
                    revisionNumber: number,
                  },
                },
              },
            ],
          }),
          JSON: () => ({}),
        }),
      );
    }
    render(
      <MemoryRouter initialEntries={['/deployments']}>
        <NuqsTestingAdapter>
          <QueryClientProvider client={new QueryClient()}>
            <RelayEnvironmentProvider environment={environment}>
              <Suspense fallback={null}>
                <DeploymentListPage />
              </Suspense>
            </RelayEnvironmentProvider>
          </QueryClientProvider>
        </NuqsTestingAdapter>
      </MemoryRouter>,
    );

    await user.click(await screen.findByText('#1'));
    expect(await screen.findByText('runtime-1')).toBeInTheDocument();

    number = 2;
    const refresh = screen.getByRole('button', {
      name: 'comp:BAIFetchKeyButton.Refresh',
      hidden: true,
    });
    await waitFor(() => expect(refresh).not.toHaveAttribute('aria-disabled'), {
      timeout: 5000,
    });
    fireEvent.click(refresh);

    expect(await screen.findByText('#2')).toBeInTheDocument();
    expect(screen.getByText('runtime-1')).toBeInTheDocument();
    expect(screen.queryByText('runtime-2')).not.toBeInTheDocument();
  });
});
