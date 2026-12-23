/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { GeneralDeploymentModalTestQuery } from '../../../__generated__/GeneralDeploymentModalTestQuery.graphql';
import GeneralDeploymentModal from './GeneralDeploymentModal';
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
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * What the window of a general deployment sends: the whole mutation input, so
 * a model field can never slip in.
 */

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ user_uuid: 'user-id' }),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('../../../hooks/useRouteScope', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouteScope: () => 'project',
  useProjectPath: () => (path: string) => `/${path}`,
}));

vi.mock('../../../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

vi.mock('../../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));

vi.mock('../../../components/FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({
    generateFolderPath: (id: string) => `/folder/${id}`,
  }),
}));

// The resource form is not changed by this window; a probe registers the values
// it would, and keeps the ones the window prefilled.
vi.mock(
  '../../../components/SessionFormItems/ResourceAllocationFormItems',
  async () => {
    const React = await import('react');
    const { Form } = await import('../../../form-engine');
    const Probe = () => {
      const form = Form.useFormInstance();
      React.useEffect(() => {
        if (!form.getFieldValue(['resource', 'cpu'])) {
          form.setFieldValue(['resource', 'cpu'], 1);
          form.setFieldValue(['resource', 'mem'], '1g');
        }
      }, [form]);
      return React.createElement(
        React.Fragment,
        null,
        [
          ['resource', 'cpu'],
          ['resource', 'mem'],
          ['resource', 'shmem'],
          ['resource', 'accelerator'],
          ['resource', 'acceleratorType'],
          'cluster_mode',
          'cluster_size',
        ].map((name) =>
          React.createElement(
            Form.Item,
            { key: String(name), name, noStyle: true },
            React.createElement('input', { type: 'hidden' }),
          ),
        ),
      );
    };
    return {
      default: Probe,
      RESOURCE_ALLOCATION_INITIAL_FORM_VALUES: {
        cluster_mode: 'single-node',
        cluster_size: 1,
        resource: { shmem: '' },
      },
      AUTOMATIC_DEFAULT_SHMEM: '64m',
    };
  },
);

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('backend.ai-ui')>()),
    BAIScopedResourceGroupSelect: (props: any) =>
      React.createElement(
        'button',
        { type: 'button', onClick: () => props.onChange?.('group-id') },
        'pick-group',
      ),
    BAIVFolderMountConfigInput: () => null,
    useSuspendedAutoMountedVFolders: () => ({ autoMountedFolders: [] }),
  };
});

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

const IMAGE_ID = '11111111-1111-4111-8111-111111111111';
const FOLDER_ID = '22222222-2222-4222-8222-222222222222';

const REVISION = {
  imageId: IMAGE_ID,
  image: {
    name: 'cr.example.io/apps/web-app:1.4',
    architecture: 'x86_64',
    labels: [],
  },
  startupCommand: 'npm run start',
  ports: [{ port: 8080, protocol: 'HTTP' }],
  healthCheck: {
    port: 8080,
    path: '/health',
    interval: 7,
    maxRetries: 3,
    initialDelay: 30,
    maxWaitTime: 5,
    expectedStatusCode: 204,
  },
  metricsEndpoint: { port: 8080, path: '/metrics' },
  environ: { NODE_ENV: 'production' },
  mounts: [
    {
      vfolderId: FOLDER_ID,
      mountDestination: '/srv/data',
      mountPermission: 'READ_WRITE',
      subpath: 'site',
    },
    // The same folder again, on another path.
    {
      vfolderId: FOLDER_ID,
      mountDestination: '/srv/logs',
      mountPermission: 'READ_ONLY',
      subpath: 'logs',
    },
  ],
  clusterMode: 'SINGLE_NODE',
  clusterSize: 1,
  resourceSlots: [
    { slotName: 'cpu', quantity: '2' },
    { slotName: 'mem', quantity: '2147483648' },
    { slotName: 'cuda.device', quantity: '1' },
    { slotName: 'rocm.device', quantity: '2' },
  ],
  resourceOpts: { shmem: '64m', allow_fragmentation: true },
  bootstrapScript: 'echo boot',
  callbackUrl: 'https://callback.example',
  terminationGracePeriod: 45,
};

const launcherImage = (tag: string) => ({
  entityId: IMAGE_ID,
  name: `cr.example.io/apps/web-app:${tag}`,
  registryHost: 'cr.example.io',
  image: 'apps/web-app',
  tag,
  architecture: 'x86_64',
  accelerators: [],
  labels: [],
  resourceLimits: [],
});

// Answers each query the window makes, as often as it is asked.
const answerQueries = (environment: RelayMockEnvironment) => {
  for (let i = 0; i < 20; i += 1) {
    environment.mock.queueOperationResolver((operation) => {
      const { name, operationKind } = operation.request.node.params;
      if (operationKind === 'mutation' || name.includes('TestQuery')) {
        return null;
      }
      return MockPayloadGenerator.generate(operation, {
        ImageConnection: () => ({
          totalCount: 1,
          items: [launcherImage('1.4')],
        }),
        ImagePage: () => ({ totalCount: 1, items: [launcherImage('1.4')] }),
        ContainerRegistryNamespacePage: () => ({ totalCount: 0, items: [] }),
        ResourceGroupPage: () => ({ items: [] }),
        ResourceGroup: () => ({ name: 'group-name' }),
        VFolder: () => ({ entityId: FOLDER_ID, name: 'docs-data' }),
        useMyStorageVolumePermissionsQuery: () => ({}),
        JSON: () => ({}),
      });
    });
  }
};

const operationNamed = (environment: RelayMockEnvironment, name: string) =>
  environment.mock
    .getAllOperations()
    .find((operation) => operation.request.node.params.name === name);

const sentInput = async (environment: RelayMockEnvironment, name: string) =>
  await waitFor(() => {
    const operation = operationNamed(environment, name);
    expect(operation).toBeDefined();
    return operation!.request.variables;
  });

const renderWith = (
  environment: RelayMockEnvironment,
  children: React.ReactNode,
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>{children}</Suspense>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );

const renderCreate = () => {
  const environment = createMockEnvironment();
  answerQueries(environment);
  renderWith(
    environment,
    <GeneralDeploymentModal
      open
      project={{ id: 'project-id', name: 'project' }}
      onRequestClose={vi.fn()}
    />,
  );
  return environment;
};

const AddRevision = () => {
  const data = useLazyLoadQuery<GeneralDeploymentModalTestQuery>(
    graphql`
      query GeneralDeploymentModalTestQuery @relay_test_operation {
        deployment(id: "deployment-id") {
          ...GeneralDeploymentModal_deployment
        }
      }
    `,
    {},
  );
  return data.deployment ? (
    <GeneralDeploymentModal
      open
      deploymentFrgmt={data.deployment}
      onRequestClose={vi.fn()}
    />
  ) : null;
};

const renderAddRevision = async () => {
  const environment = createMockEnvironment();
  renderWith(environment, <AddRevision />);
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: () => ({
          entityId: 'deployment-id',
          projectId: 'project-id',
          project: { name: 'project' },
          resourceGroup: { name: 'group-name' },
          currentRevision: REVISION,
          targetRevision: null,
        }),
      }),
    );
    answerQueries(environment);
  });
  return environment;
};

const imageVersionSelected = () =>
  waitFor(() => expect(screen.getAllByText(/1\.4/).length).toBeGreaterThan(0));

describe('general deployment window', () => {
  it('creates a deployment from an image with no model field', async () => {
    const user = userEvent.setup();
    const environment = renderCreate();

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    await user.type(
      screen.getByRole('textbox', { name: 'deployment.StartCommand' }),
      'npm run start',
    );
    await user.type(
      screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
      '8080',
    );
    await user.type(
      screen.getByRole('textbox', { name: 'deployment.HealthCheckPath' }),
      '/health',
    );
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalCreateMutation',
    );
    expect(input).toEqual({
      projectId: 'project-id',
      resourceGroupId: 'group-id',
      name: 'docs-web',
      tags: null,
      openToPublic: false,
      replicaCount: 1,
      initialRevision: {
        imageId: IMAGE_ID,
        startupCommand: 'npm run start',
        ports: [{ port: 8080, protocol: 'HTTP' }],
        healthCheck: { port: 8080, path: '/health' },
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        resourceSlots: [
          { slotName: 'cpu', quantity: '1' },
          { slotName: 'mem', quantity: '1073741824' },
        ],
      },
    });
  });

  it.each([
    ['', 'deployment.PortRequired'],
    ['70000', 'deployment.PortRange'],
  ])('keeps a port of "%s" from the server', async (port, message) => {
    const user = userEvent.setup();
    const environment = renderCreate();

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    if (port) {
      await user.type(
        screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
        port,
      );
    }
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(
      operationNamed(environment, 'GeneralDeploymentModalCreateMutation'),
    ).toBeUndefined();
  });

  it('refuses a port entered twice', async () => {
    const user = userEvent.setup();
    const environment = renderCreate();

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddPort' }),
    );
    for (const name of ['deployment.Port 1', 'deployment.Port 2']) {
      await user.type(screen.getByRole('spinbutton', { name }), '8080');
    }
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    expect(
      (await screen.findAllByText('deployment.PortDuplicate')).length,
    ).toBeGreaterThan(0);
    expect(
      operationNamed(environment, 'GeneralDeploymentModalCreateMutation'),
    ).toBeUndefined();
  });

  const UNCHANGED = {
    imageId: IMAGE_ID,
    startupCommand: 'npm run start',
    ports: [{ port: 8080, protocol: 'HTTP' }],
    healthCheck: REVISION.healthCheck,
    environ: { NODE_ENV: 'production' },
    mounts: [
      {
        vfolderId: FOLDER_ID,
        mountDestination: '/srv/data',
        subpath: 'site',
        mountPermission: 'READ_WRITE',
      },
      {
        vfolderId: FOLDER_ID,
        mountDestination: '/srv/logs',
        subpath: 'logs',
        mountPermission: 'READ_ONLY',
      },
    ],
    clusterMode: 'SINGLE_NODE',
    clusterSize: 1,
    resourceSlots: [
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '2147483648' },
      { slotName: 'cuda.device', quantity: '1' },
      { slotName: 'rocm.device', quantity: '2' },
    ],
    resourceOpts: { shmem: '64m', allow_fragmentation: true },
    bootstrapScript: 'echo boot',
    callbackUrl: 'https://callback.example',
    terminationGracePeriod: 45,
    metricsEndpoint: { port: 8080, path: '/metrics' },
    activate: true,
  };

  it('adds a revision that keeps every value of the previous one', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision();
    await imageVersionSelected();
    // Only the accelerator the window does not edit is announced.
    expect(
      screen.getByText('deployment.OtherAcceleratorsKept'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const variables = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(variables.deploymentId).toBe('deployment-id');
    expect(variables.input).toEqual(UNCHANGED);
  });

  it('changes the command and the port, and keeps the rest', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision();
    await imageVersionSelected();
    const command = screen.getByRole('textbox', {
      name: 'deployment.StartCommand',
    });
    await user.clear(command);
    await user.type(command, 'node server.js');
    const port = screen.getByRole('spinbutton', { name: 'deployment.Port 1' });
    await user.clear(port);
    await user.type(port, '3000');
    await user.tab();
    // The metrics endpoint of the closed port goes, and the window says so.
    expect(
      await screen.findByText('deployment.MetricsEndpointDropped'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    const { metricsEndpoint: _metricsEndpoint, ...rest } = UNCHANGED;
    expect(input).toEqual({
      ...rest,
      startupCommand: 'node server.js',
      ports: [{ port: 3000, protocol: 'HTTP' }],
      healthCheck: { ...REVISION.healthCheck, port: 3000 },
    });
  });
});
