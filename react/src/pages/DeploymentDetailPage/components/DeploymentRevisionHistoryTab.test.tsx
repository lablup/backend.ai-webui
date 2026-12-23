/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { DeploymentRevisionHistoryTabTestQuery } from '../../../__generated__/DeploymentRevisionHistoryTabTestQuery.graphql';
import DeploymentRevisionHistoryTab from './DeploymentRevisionHistoryTab';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** Which window "new revision from this" opens. */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    user_uuid: 'user-id',
    supports: () => true,
    isManagerVersionCompatibleWith: () => true,
  }),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserRole: () => 'user',
}));

vi.mock('../../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

vi.mock('../../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => 'project',
  useProjectPath: () => (path: string) => `/${path}`,
}));

vi.mock('../../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

vi.mock('../../../components/FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({ generateFolderPath: () => '/folder' }),
}));

vi.mock(
  '../../../components/SessionFormItems/ResourceAllocationFormItems',
  () => ({
    default: () => null,
    RESOURCE_ALLOCATION_INITIAL_FORM_VALUES: {},
    AUTOMATIC_DEFAULT_SHMEM: '64m',
  }),
);

vi.mock('../../../components/DeploymentAddRevisionModal', () => ({
  default: ({ open }: { open: boolean }) =>
    open ? <div data-testid="mock-add-revision-modal" /> : null,
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIVFolderMountConfigInput: () => null,
  useSuspendedAutoMountedVFolders: () => ({ autoMountedFolders: [] }),
}));

vi.mock('../../../hooks/useMountableStorageHosts', () => ({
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

const Tab = () => {
  const data = useLazyLoadQuery<DeploymentRevisionHistoryTabTestQuery>(
    graphql`
      query DeploymentRevisionHistoryTabTestQuery @relay_test_operation {
        deployment(id: "deployment-id") {
          ...DeploymentRevisionHistoryTab_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <Suspense fallback={null}>
      <DeploymentRevisionHistoryTab
        deploymentFrgmt={data.deployment}
        deploymentId="deployment-id"
      />
    </Suspense>
  ) : null;
};

const openFromHistory = async (managedBy: string | null) => {
  const model = {
    runtimeVariantId: managedBy ? 'variant-id' : null,
    modelDefinition: null,
    modelMountConfig: null,
  };
  const resolvers = {
    Deployment: () => ({
      entityId: 'deployment-id',
      projectId: 'project-id',
      state: 'READY',
      desiredState: 'READY',
      managedBy,
      currentRevision: model,
      targetRevision: null,
    }),
    DeploymentRevisionPage: () => ({
      totalCount: 1,
      items: [{ fieldId: 'revision-id', revisionNumber: 1, ...model }],
    }),
    JSON: () => ({}),
  };
  const environment = createMockEnvironment();
  for (let i = 0; i < 20; i += 1) {
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, resolvers),
    );
  }
  render(
    <MemoryRouter>
      <NuqsTestingAdapter>
        <QueryClientProvider client={new QueryClient()}>
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>
              <Tab />
            </Suspense>
          </RelayEnvironmentProvider>
        </QueryClientProvider>
      </NuqsTestingAdapter>
    </MemoryRouter>,
  );
  const user = userEvent.setup();
  await user.click(await screen.findByText('#1'));
  await act(async () => {});
  await user.click(await screen.findByRole('button', { name: 'button.More' }));
  await user.click(
    await screen.findByRole('menuitem', {
      name: 'deployment.AddNewRevisionFromThis',
    }),
  );
};

describe('DeploymentRevisionHistoryTab new revision window', () => {
  it('opens the general window for a general deployment', async () => {
    await openFromHistory(null);

    expect(
      await screen.findByRole('textbox', { name: 'deployment.StartCommand' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('mock-add-revision-modal'),
    ).not.toBeInTheDocument();
  });

  it('opens the model window for a model deployment', async () => {
    await openFromHistory('MODEL_DEPLOYMENT');

    expect(
      await screen.findByTestId('mock-add-revision-modal'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'deployment.StartCommand' }),
    ).not.toBeInTheDocument();
  });
});
