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

/** "New revision from this", activation and the model revision join. */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const mockNavigate = vi.fn();
let mockUserRole = 'user';

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    user_uuid: 'user-id',
    supports: () => true,
    isManagerVersionCompatibleWith: () => true,
  }),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  useWebUINavigate: () => mockNavigate,
}));

vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserRole: () => mockUserRole,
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

const renderTab = async (
  managedBy: string | null,
  {
    search = '',
    modelRevisions = [
      { fieldId: 'model-revision-id', deploymentRevisionId: 'revision-id' },
    ],
  }: {
    search?: string;
    modelRevisions?: ReadonlyArray<object>;
  } = {},
) => {
  // What the manager answers from the activation on.
  let isActivated = false;
  const resolvers = {
    Deployment: () => ({
      id: 'deployment-global-id',
      entityId: 'deployment-id',
      projectId: 'project-id',
      state: 'READY',
      desiredState: 'READY',
      managedBy,
      currentRevisionId: isActivated ? 'revision-id' : 'current-id',
      targetRevisionId: null,
    }),
    DeploymentRevisionPage: () => ({
      totalCount: 1,
      items: [{ fieldId: 'revision-id', revisionNumber: 1 }],
    }),
    ModelRevisionPage: () => ({ items: modelRevisions }),
    JSON: () => ({}),
  };
  const environment = createMockEnvironment();
  const operations: Array<{
    name: string;
    variables: Record<string, any>;
  }> = [];
  for (let i = 0; i < 20; i += 1) {
    environment.mock.queueOperationResolver((operation) => {
      isActivated ||= operation.request.node.params.name.includes('Activate');
      operations.push({
        name: operation.request.node.params.name,
        variables: operation.request.variables,
      });
      return MockPayloadGenerator.generate(operation, resolvers);
    });
  }
  render(
    <MemoryRouter>
      <NuqsTestingAdapter searchParams={search}>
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
  await screen.findByText('#1');
  return { user, operations };
};

const openFromHistory = async (managedBy: string | null) => {
  const { user } = await renderTab(managedBy);
  await user.click(screen.getByText('#1'));
  await act(async () => {});
  await user.click(await screen.findByRole('button', { name: 'button.More' }));
  await user.click(
    await screen.findByRole('menuitem', {
      name: 'deployment.AddNewRevisionFromThis',
    }),
  );
};

const applyFromDrawer = async (managedBy: string | null) => {
  const { user, operations } = await renderTab(managedBy);
  await user.click(screen.getByText('#1'));
  await act(async () => {});
  const applyButtons = await screen.findAllByRole('button', {
    name: 'deployment.Apply',
  });
  await user.click(applyButtons[applyButtons.length - 1]);
  const confirmButtons = await screen.findAllByRole('button', {
    name: 'deployment.Apply',
  });
  await user.click(confirmButtons[confirmButtons.length - 1]);
  await act(async () => {});
  return operations;
};

describe('DeploymentRevisionHistoryTab activation', () => {
  it('activates the model revision of a model deployment', async () => {
    const operations = await applyFromDrawer('MODEL_DEPLOYMENT');

    expect(
      operations.find(
        (op) => op.name === 'DeploymentRevisionHistoryTabActivateModelMutation',
      )?.variables,
    ).toEqual({
      modelDeploymentId: 'deployment-id',
      input: { revisionId: 'model-revision-id' },
    });
  });

  it('activates the deployment revision of a general deployment', async () => {
    const operations = await applyFromDrawer(null);

    expect(
      operations.find(
        (op) => op.name === 'DeploymentRevisionHistoryTabActivateMutation',
      )?.variables,
    ).toEqual({
      deploymentId: 'deployment-id',
      input: { revisionId: 'revision-id' },
    });
    expect(operations[1].variables.isModelDeployment).toBe(false);
  });

  it.each(['MODEL_DEPLOYMENT', null])(
    'moves the Current mark after the activation (%s)',
    async (managedBy) => {
      await applyFromDrawer(managedBy);

      expect(
        (await screen.findAllByText('deployment.Current')).length,
      ).toBeGreaterThan(0);
    },
  );

  it('blocks Apply for a revision without a model revision', async () => {
    const { user } = await renderTab('MODEL_DEPLOYMENT', {
      modelRevisions: [],
    });
    await user.click(screen.getByText('#1'));
    await act(async () => {});

    const applyButtons = await screen.findAllByRole('button', {
      name: 'deployment.Apply',
    });
    expect(applyButtons[applyButtons.length - 1]).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('does not send the model folder filter of an old link', async () => {
    const filter = {
      AND: [
        { modelVfolderId: { equals: 'folder-id' } },
        { clusterMode: { equals: 'SINGLE_NODE' } },
      ],
    };
    const { operations } = await renderTab('MODEL_DEPLOYMENT', {
      search: `?rvFilter=${encodeURIComponent(JSON.stringify(filter))}`,
    });

    expect(operations[1].variables.filter).toEqual({
      AND: [{ clusterMode: { equals: 'SINGLE_NODE' } }],
    });
  });
});

describe('DeploymentRevisionHistoryTab model columns', () => {
  it('shows the values of the joined model revision', async () => {
    await renderTab('MODEL_DEPLOYMENT', {
      modelRevisions: [
        {
          fieldId: 'model-revision-id',
          deploymentRevisionId: 'revision-id',
          modelMountConfig: {
            vfolderId: 'folder-id',
            vfolder: { entityId: 'folder-id', name: 'llama-folder' },
          },
          runtimeVariant: { name: 'vllm' },
        },
      ],
    });

    expect(screen.getByText('llama-folder')).toBeInTheDocument();
    expect(screen.getByText('vllm')).toBeInTheDocument();
  });
});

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

describe('DeploymentRevisionHistoryTab preset from a revision', () => {
  afterEach(() => {
    mockUserRole = 'user';
  });

  it.each([
    [
      'MODEL_DEPLOYMENT',
      'sourceRevisionId=revision-id&sourceModelDeploymentId=deployment-id',
    ],
    [null, 'sourceRevisionId=revision-id'],
  ])('links the preset page (%s)', async (managedBy, search) => {
    mockUserRole = 'superadmin';
    const { user } = await renderTab(managedBy);

    await user.click(screen.getByRole('button', { name: /more/i }));
    await user.click(
      await screen.findByRole('menuitem', {
        name: 'deployment.CreatePresetFromThis',
      }),
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ search }),
    );
  });
});

describe('DeploymentRevisionHistoryTab copy of a revision', () => {
  it('is blocked without a model revision to copy', async () => {
    const { user } = await renderTab('MODEL_DEPLOYMENT', {
      modelRevisions: [],
    });

    await user.click(screen.getByRole('button', { name: /more/i }));

    expect(
      await screen.findByRole('menuitem', {
        name: /deployment.AddNewRevisionFromThis/,
      }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByText('deployment.CopyDisabledRecentOnly'),
    ).toBeInTheDocument();
  });
});
