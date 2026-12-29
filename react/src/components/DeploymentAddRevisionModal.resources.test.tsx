/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { DeploymentAddRevisionModalResourcesTestQuery } from '../__generated__/DeploymentAddRevisionModalResourcesTestQuery.graphql';
import { App } from '../app-shim';
import DeploymentAddRevisionModal from './DeploymentAddRevisionModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** The sizes of a loaded revision through the real resource form. */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    user_uuid: 'user-id',
    isManagerVersionCompatibleWith: () => false,
  }),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => 'project',
}));

vi.mock('../hooks/useBAISetting', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('../hooks/useBAISetting')>()),
    useBAISettingUserState: (key: string) => {
      const state = React.useState(
        key === 'deploymentRevisionCreationMode' ? 'custom' : undefined,
      );
      return state;
    },
  };
});

vi.mock('../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

vi.mock('./FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({
    open: vi.fn(),
    generateFolderPath: (id: string) => `/folder/${id}`,
  }),
}));

const RESOURCE_SLOTS = vi.hoisted(() => ({
  cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
  mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
  'cuda.mem': {
    human_readable_name: 'GPU memory',
    display_unit: 'GiB',
    number_format: { binary: true },
  },
}));

vi.mock('../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/backendai')>()),
  useResourceSlots: () => [RESOURCE_SLOTS, vi.fn()],
  useResourceSlotsDetails: () => ({
    isLoading: false,
    resourceSlotsInRG: RESOURCE_SLOTS,
    mergedResourceSlots: RESOURCE_SLOTS,
    deviceMetaData: undefined,
    refresh: vi.fn(),
  }),
}));

vi.mock('../hooks/hooksUsingRelay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/hooksUsingRelay')>()),
  useCurrentResourcePolicyLazyLoadQuery: () => [
    {
      resourcePolicy: {
        maxContainersPerSession: 4,
        maxConcurrentSessions: 10,
      },
    },
    vi.fn(),
  ],
}));

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../hooks/useWebUIConfig')>();
  return {
    ...actual,
    useEffectiveLoginConfig: () => ({
      ...actual.useEffectiveLoginConfig(),
      allowCustomResourceAllocation: true,
    }),
  };
});

vi.mock('./ImageEnvironmentSelectFormItems', async () => {
  const React = await import('react');
  const { BAIFormItem } = await import('backend.ai-ui');
  return {
    default: () =>
      React.createElement(
        BAIFormItem,
        { name: ['environments', 'manual'] },
        React.createElement('input', { 'aria-label': 'manual-image-name' }),
      ),
  };
});
vi.mock('./RuntimeParameterFormSection', () => ({
  default: () => null,
  RUNTIME_PARAMS_NAMESPACE: 'runtimeParams',
}));
vi.mock('./EnvVarFormList', () => ({ default: () => null }));
vi.mock('./FolderCreateModal', () => ({ default: () => null }));
vi.mock('./DeploymentPresetDetailModal', () => ({ default: () => null }));
vi.mock('../hooks/useMountableStorageHosts', () => ({
  useMountableStorageHosts: () => [],
}));

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const button = (label: string, value: string) => (props: any) =>
    React.createElement(
      'button',
      { type: 'button', onClick: () => props.onChange?.(value) },
      label,
    );
  return {
    ...(await importOriginal<typeof import('backend.ai-ui')>()),
    BAIVFolderMountConfigInput: () => null,
    useSuspendedAutoMountedVFolders: () => ({
      autoMountedFolders: [],
      refetch: () => {},
    }),
    BAIScopedVFolderSelect: button('pick-folder', 'model-folder-id'),
    BAIRuntimeVariantSelect: button('pick-variant', 'runtime-variant-id'),
    BAIAvailablePresetSelect: button('pick-preset', 'preset-id'),
  };
});

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', () =>
    Promise.resolve({
      json: () => Promise.resolve({ imageInfo: {}, tagAlias: {} }),
    }),
  );
});

const Harness = () => {
  const data = useLazyLoadQuery<DeploymentAddRevisionModalResourcesTestQuery>(
    graphql`
      query DeploymentAddRevisionModalResourcesTestQuery @relay_test_operation {
        deployment(id: "00000000-0000-0000-0000-000000000001") {
          ...DeploymentAddRevisionModal_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <DeploymentAddRevisionModal
      open
      deploymentFrgmt={data.deployment}
      onRequestClose={vi.fn()}
    />
  ) : null;
};

const loadRevision = async (
  resourceSlots: Array<{ slotName: string; quantity: string }>,
  shmem: string,
) => {
  const user = userEvent.setup();
  const environment = createMockEnvironment();
  for (let i = 0; i < 40; i += 1) {
    environment.mock.queueOperationResolver((operation) => {
      const { name, operationKind } = operation.request.node.params;
      if (
        operationKind === 'mutation' ||
        name === 'DeploymentAddRevisionModalManualImageQuery'
      ) {
        return null;
      }
      if (name === 'useResourceLimitAndRemainingQuery') {
        return { data: { effectiveResourceLimits: null } };
      }
      return MockPayloadGenerator.generate(operation, {
        Deployment: () => ({
          resourceGroup: { name: 'group-name' },
          projectId: 'project-id',
          project: { name: 'project', type: 'GENERAL' },
        }),
        ModelDeployment: () => ({
          currentRevision: {
            clusterMode: 'SINGLE_NODE',
            clusterSize: 1,
            resourceSlots,
            resourceOpts: { shmem },
            presetValues: [],
            mounts: [],
          },
        }),
        DeploymentRevisionPresetPage: () => ({ totalCount: 1 }),
        ResourcePresetAvailabilitiesPayload: () => ({ presets: [] }),
        JSON: () => ({}),
      });
    });
  }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <App>
          <Suspense fallback={null}>
            <Harness />
          </Suspense>
        </App>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );

  await user.click(await screen.findByRole('button', { name: 'pick-folder' }));
  await user.click(
    screen.getByRole('button', { name: 'deployment.LoadCurrentRevision' }),
  );
  await user.click(await screen.findByRole('button', { name: 'pick-variant' }));
  // The resource form applies its own rules after the values land.
  await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
  return { user, environment };
};

const submit = async ({
  user,
  environment,
}: Awaited<ReturnType<typeof loadRevision>>) => {
  await user.type(
    screen.getByLabelText('manual-image-name'),
    'cr.backend.ai/stable/python:3.9@aarch64',
  );
  await user.click(
    screen.getByRole('button', { name: 'deployment.AddRevision' }),
  );
  const findOperation = (name: string) =>
    waitFor(() => {
      const operation = environment.mock
        .getAllOperations()
        .find((o) => o.request.node.params.name === name);
      expect(operation).toBeDefined();
      return operation!;
    });
  const lookup = await findOperation(
    'DeploymentAddRevisionModalManualImageQuery',
  );
  await act(async () => {
    environment.mock.resolve(
      lookup,
      MockPayloadGenerator.generate(lookup, {
        ImagePage: () => ({
          items: [
            {
              id: 'image-node-id',
              entityId: '11111111-2222-3333-4444-555555555555',
            },
          ],
        }),
      }),
    );
  });
  const mutation = await findOperation(
    'DeploymentAddRevisionModalAddModelRevisionMutation',
  );
  return mutation.request.variables.input;
};

describe('DeploymentAddRevisionModal with the real resource form', () => {
  // The form's minimum memory is 128 MiB, so these bytes cannot be submitted.
  it('shows 100,000,000 bytes of memory unrounded', async () => {
    await loadRevision(
      [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity: '100000000' },
      ],
      '1m',
    );

    expect(screen.getByDisplayValue('95.367431640625')).toBeInTheDocument();
  });

  it('sends the memory and the GPU memory as loaded', async () => {
    const slots = [
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '200000000' },
      { slotName: 'cuda.mem', quantity: '17179869184' },
    ];
    const loaded = await loadRevision(slots, '1m');
    expect(screen.getByDisplayValue('190.73486328125')).toBeInTheDocument();
    expect(screen.getByDisplayValue('16')).toBeInTheDocument();

    const input = await submit(loaded);

    expect(input.resourceSlots).toEqual(slots);
    expect(input.resourceOpts).toEqual({ shmem: '1m' });
  });

  it('sends no accelerator of 0', async () => {
    const input = await submit(
      await loadRevision(
        [
          { slotName: 'cpu', quantity: '2' },
          { slotName: 'mem', quantity: '1073741824' },
          { slotName: 'cuda.mem', quantity: '0' },
        ],
        '64m',
      ),
    );

    expect(input.resourceSlots).toEqual([
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '1073741824' },
    ]);
  });
});
