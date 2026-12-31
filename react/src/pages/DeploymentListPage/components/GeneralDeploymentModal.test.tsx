/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { GeneralDeploymentModalTestQuery } from '../../../__generated__/GeneralDeploymentModalTestQuery.graphql';
import type { GeneralDeploymentModalTwoRevisionsTestQuery } from '../../../__generated__/GeneralDeploymentModalTwoRevisionsTestQuery.graphql';
import { App } from '../../../app-shim';
import GeneralDeploymentModal from './GeneralDeploymentModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import { Suspense, useState } from 'react';
import {
  commitLocalUpdate,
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

// The real resource form runs, so what it writes into the fields is what the
// window sends. Only what it reads outside Relay is replaced.
const RESOURCE_SLOTS = vi.hoisted(() => ({
  cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
  mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
  'cuda.device': { human_readable_name: 'GPU', display_unit: 'GPU' },
  'rocm.device': { human_readable_name: 'ROCm GPU', display_unit: 'GPU' },
}));

vi.mock('../../../hooks/backendai', async (importOriginal) => {
  const React = await import('react');
  return {
    ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
    useResourceSlots: () => [RESOURCE_SLOTS, vi.fn()],
    // As the real hook: the slots of a group arrive after the group is known.
    useResourceSlotsDetails: (resourceGroupName?: string) => {
      const [loadedFor, setLoadedFor] = React.useState<string>();
      React.useEffect(() => {
        const timer = setTimeout(() => setLoadedFor(resourceGroupName), 100);
        return () => clearTimeout(timer);
      }, [resourceGroupName]);
      return {
        isLoading: false,
        resourceSlotsInRG: loadedFor ? RESOURCE_SLOTS : undefined,
        mergedResourceSlots: RESOURCE_SLOTS,
        deviceMetaData: undefined,
        refresh: vi.fn(),
      };
    },
  };
});

const resourceForm = vi.hoisted(() => ({ isLoading: false }));

vi.mock('../../../hooks/hooksUsingRelay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/hooksUsingRelay')>()),
  // Only the resource form reads the policy, so withholding it leaves that
  // form in its loading state.
  useCurrentResourcePolicyLazyLoadQuery: () => {
    if (resourceForm.isLoading) throw new Promise(() => {});
    return [
      {
        resourcePolicy: {
          maxContainersPerSession: 4,
          maxConcurrentSessions: 10,
        },
      },
      vi.fn(),
    ];
  },
}));

const login = vi.hoisted(() => ({
  allowCustomResourceAllocation: true,
  allowManualImageName: false,
}));

vi.mock('../../../hooks/useWebUIConfig', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../hooks/useWebUIConfig')>();
  return {
    ...actual,
    useEffectiveLoginConfig: () => ({
      ...actual.useEffectiveLoginConfig(),
      allowCustomResourceAllocation: login.allowCustomResourceAllocation,
      allow_manual_image_name_for_session: login.allowManualImageName,
    }),
  };
});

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
const SECOND_IMAGE_ID = '33333333-3333-4333-8333-333333333333';
const FOLDER_ID = '22222222-2222-4222-8222-222222222222';

const REVISION = {
  id: 'revision-1',
  imageId: IMAGE_ID,
  image: {
    // Not `registry/namespace:tag`, as some servers answer.
    name: 'apps/web-app:1.4',
    registryHost: 'cr.example.io',
    image: 'apps/web-app',
    tag: '1.4',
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
  accelerators: ['*'],
  labels: [],
  resourceLimits: [],
});

const preset = (
  sharedMemory: number,
  extraSlots: { slotName: string; quantity: string }[] = [],
) => ({
  presetId: 'preset-id',
  id: 'preset-id',
  name: 'small',
  resourceSlots: [
    { slotName: 'cpu', quantity: '1' },
    { slotName: 'mem', quantity: '1073741824' },
    ...extraSlots,
  ],
  sharedMemory: String(sharedMemory),
  resourceGroupId: null,
  available: true,
});

const gatewayGroup = (purpose: 'AUTHENTICATED' | 'PUBLIC') => ({
  id: `${purpose}-node`,
  entityId: `${purpose}-group`,
  name: purpose.toLowerCase(),
  purpose,
  network: 'EXTERNAL',
  wildcardDomain:
    purpose === 'PUBLIC' ? 'open.example.com' : 'apps.example.com',
  httpsPorts: [10443],
});

interface Server {
  /** The purposes the project has a group of; `null` refuses the read. */
  groups?: Array<'AUTHENTICATED' | 'PUBLIC'> | null;
  presets?: ReturnType<typeof preset>[];
  failsGroupName?: boolean;
  /** Leaves the image lookup before the mutation unanswered. */
  holdsImageLookup?: boolean;
  /** What the listed image declares; none is an image with no label. */
  accelerators?: string[];
  /** A second listed image, tag 2.0, declaring these. */
  secondImage?: string[];
}

// Answers each query the window makes, as often as it is asked.
const answerQueries = (
  environment: RelayMockEnvironment,
  {
    groups = ['AUTHENTICATED', 'PUBLIC'],
    presets = [],
    failsGroupName,
    holdsImageLookup,
    accelerators = ['*'],
    secondImage,
  }: Server = {},
) => {
  const images = () => [
    { ...launcherImage('1.4'), accelerators },
    ...(secondImage
      ? [
          {
            ...launcherImage('2.0'),
            entityId: SECOND_IMAGE_ID,
            accelerators: secondImage,
          },
        ]
      : []),
  ];
  for (let i = 0; i < 60; i += 1) {
    environment.mock.queueOperationResolver((operation) => {
      const { name, operationKind } = operation.request.node.params;
      if (
        operationKind === 'mutation' ||
        name.includes('TestQuery') ||
        (holdsImageLookup && name === 'GeneralDeploymentModalManualImageQuery')
      ) {
        return null;
      }
      if (name === 'useDefaultIngressGatewayGroupsQuery') {
        const page = (purpose: 'AUTHENTICATED' | 'PUBLIC') => ({
          items: groups?.includes(purpose) ? [gatewayGroup(purpose)] : [],
        });
        return {
          data: {
            project: groups && {
              id: 'project-node',
              defaultAuthenticated: page('AUTHENTICATED'),
              authenticated: page('AUTHENTICATED'),
              defaultPublic: page('PUBLIC'),
              public: page('PUBLIC'),
            },
          },
        };
      }
      if (name === 'IngressGatewayGroupSelectQuery') {
        return {
          data: {
            project: {
              id: 'project-node',
              usableIngressGatewayGroups: {
                totalCount: 1,
                items: [gatewayGroup('AUTHENTICATED')],
              },
            },
          },
        };
      }
      if (
        failsGroupName &&
        name === 'GeneralDeploymentModalResourceGroupQuery'
      ) {
        return new Error('no answer');
      }
      // No policy limits, so a preset of the group can be chosen.
      if (name === 'useResourceLimitAndRemainingQuery') {
        return { data: { effectiveResourceLimits: null } };
      }
      return MockPayloadGenerator.generate(operation, {
        ResourcePresetAvailabilitiesPayload: () => ({ presets }),
        ImageConnection: () => ({ totalCount: 2, items: images() }),
        ImagePage: () => ({ totalCount: 2, items: images() }),
        ContainerRegistryNamespacePage: () => ({ totalCount: 0, items: [] }),
        // The window's own single-group pick finds none; the form's group list
        // and name lookups find the one group.
        ResourceGroupPage: () => ({
          items:
            name === 'GeneralDeploymentModalResourceGroupsQuery'
              ? []
              : [
                  {
                    id: 'group-node',
                    entityId: 'group-id',
                    name: 'group-name',
                  },
                ],
        }),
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
        <App>
          <Suspense fallback={null}>{children}</Suspense>
        </App>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );

const Create = () => {
  const [open, setOpen] = useState(true);
  return (
    <GeneralDeploymentModal
      open={open}
      project={{ id: 'project-id', name: 'project' }}
      onRequestClose={() => setOpen(false)}
    />
  );
};

const renderCreate = (server?: Server) => {
  const environment = createMockEnvironment();
  answerQueries(environment, server);
  renderWith(environment, <Create />);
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

const renderAddRevision = async (deployment: object = {}, server?: Server) => {
  const environment = createMockEnvironment();
  renderWith(environment, <AddRevision />);
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: () => ({
          entityId: 'deployment-id',
          projectId: 'project-id',
          resourceGroupId: 'group-id',
          project: { name: 'project' },
          resourceGroup: { name: 'group-name' },
          currentRevision: REVISION,
          targetRevision: null,
          ...deployment,
        }),
      }),
    );
    answerQueries(environment, server);
  });
  return environment;
};

/** The window as a screen opens it, from either of two revisions. */
const Reopenable = () => {
  const data = useLazyLoadQuery<GeneralDeploymentModalTwoRevisionsTestQuery>(
    graphql`
      query GeneralDeploymentModalTwoRevisionsTestQuery @relay_test_operation {
        deployment(id: "deployment-id") {
          ...GeneralDeploymentModal_deployment
          currentRevision {
            ...GeneralDeploymentModal_revision
          }
        }
        other: deployment(id: "other-id") {
          currentRevision {
            ...GeneralDeploymentModal_revision
          }
        }
      }
    `,
    {},
  );
  const [from, setFrom] = useState<'current' | 'other' | null>(null);
  return data.deployment ? (
    <>
      <button type="button" onClick={() => setFrom('current')}>
        open-current
      </button>
      <button type="button" onClick={() => setFrom('other')}>
        open-other
      </button>
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <GeneralDeploymentModal
            open={!!from}
            deploymentFrgmt={data.deployment}
            sourceRevisionFrgmt={
              from === 'other'
                ? data.other?.currentRevision
                : data.deployment.currentRevision
            }
            onRequestClose={() => setFrom(null)}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  ) : null;
};

const renderReopenable = async () => {
  const environment = createMockEnvironment();
  renderWith(environment, <Reopenable />);
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        Deployment: (context) => ({
          id: context.alias === 'other' ? 'other-node' : 'deployment-node',
          entityId: 'deployment-id',
          projectId: 'project-id',
          resourceGroupId: 'group-id',
          project: { name: 'project' },
          resourceGroup: { name: 'group-name' },
          currentRevision:
            context.alias === 'other'
              ? {
                  ...REVISION,
                  id: 'revision-3',
                  startupCommand: 'npm run other',
                  terminationGracePeriod: 90,
                }
              : REVISION,
          targetRevision: null,
        }),
      }),
    );
    answerQueries(environment);
  });
  return environment;
};

const command = () =>
  screen.getByRole('textbox', { name: 'deployment.StartCommand' });

const imageVersionSelected = () =>
  waitFor(() => expect(screen.getAllByText(/1\.4/).length).toBeGreaterThan(0));

// The accelerator number of the real resource form has no name of its own.
const acceleratorInput = () =>
  screen
    .getAllByRole('spinbutton')
    .find((input) =>
      input
        .closest('[class*=form-item]')
        ?.textContent?.includes('session.launcher.AIAccelerator'),
    )!;

const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 400)));

// The resource fields show once the slots of the group have arrived.
const resourcesShown = () =>
  waitFor(() => expect(acceleratorInput()).toBeInTheDocument());

// Whether the form picks a preset itself depends on whether the presets or the
// group's slots answer first, so a test that needs one chooses it.
const choosePreset = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(
    await waitFor(() => {
      const trigger = document.querySelector<HTMLElement>(
        '[data-uic-field-item="allocationPreset"] [aria-haspopup=listbox]',
      );
      expect(trigger).toBeInTheDocument();
      return trigger!;
    }),
  );
  await user.click(await screen.findByRole('option', { name: /small/ }));
};

describe('general deployment window', () => {
  afterEach(() => {
    resourceForm.isLoading = false;
  });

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
    await resourcesShown();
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
      ingressFrontends: [
        { targetPort: 8080, ingressGatewayGroupId: 'AUTHENTICATED-group' },
      ],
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
          { slotName: 'mem', quantity: '134217728' },
        ],
        resourceOpts: { shmem: '67108864' },
      },
    });
  });

  it.each([67108864, 1073741824])(
    'sends the %i bytes of shared memory of the preset chosen on a create',
    async (bytes) => {
      const user = userEvent.setup();
      const environment = renderCreate({ presets: [preset(bytes)] });

      await user.type(
        await screen.findByPlaceholderText('deployment.NamePlaceholder'),
        'docs-web',
      );
      await user.click(screen.getByRole('button', { name: 'pick-group' }));
      await imageVersionSelected();
      await user.type(
        screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
        '8080',
      );
      await settle();
      await choosePreset(user);
      await user.click(screen.getByRole('button', { name: 'button.Create' }));

      const { input } = await sentInput(
        environment,
        'GeneralDeploymentModalCreateMutation',
      );
      // The preset's slots show it was the one chosen.
      expect(input.initialRevision.resourceSlots).toEqual([
        { slotName: 'cpu', quantity: '1' },
        { slotName: 'mem', quantity: '1073741824' },
      ]);
      expect(input.initialRevision.resourceOpts).toEqual({
        shmem: String(bytes),
      });
    },
  );

  it('creates nothing while the resource form is loading', async () => {
    const user = userEvent.setup();
    resourceForm.isLoading = true;
    const environment = renderCreate();
    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    await user.type(
      screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
      '8080',
    );
    await settle();
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    expect(
      (await screen.findAllByText('deployment.ResourcesNotReady')).length,
    ).toBeGreaterThan(0);
    expect(
      operationNamed(environment, 'GeneralDeploymentModalCreateMutation'),
    ).toBeUndefined();
  });

  it('adds a revision from the previous one while the resource form is loading', async () => {
    const user = userEvent.setup();
    resourceForm.isLoading = true;
    const environment = await renderAddRevision();
    await imageVersionSelected();
    await settle();

    // A revision has no address of its own to choose.
    expect(
      screen.queryByRole('radiogroup', { name: /appAddress\.Access/ }),
    ).not.toBeInTheDocument();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual(REVISION.resourceSlots);
  });

  it('says why nothing is created when the group name cannot be read', async () => {
    const user = userEvent.setup();
    const environment = renderCreate({ failsGroupName: true });

    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    await user.type(
      screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
      '8080',
    );
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    expect(
      (await screen.findAllByText('deployment.ResourceGroupNameNotRead'))
        .length,
    ).toBeGreaterThan(0);
    expect(
      operationNamed(environment, 'GeneralDeploymentModalCreateMutation'),
    ).toBeUndefined();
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

  // The form's minimum memory is 128 MiB: smaller loaded sizes are only shown.
  const withMemory = (quantity: string) => ({
    currentRevision: {
      ...REVISION,
      resourceSlots: [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity },
      ],
      resourceOpts: { shmem: '1048577' },
    },
  });

  it('shows 100,000,000 bytes of memory unrounded', async () => {
    await renderAddRevision(withMemory('100000000'));
    await imageVersionSelected();
    await resourcesShown();

    expect(screen.getAllByDisplayValue('95.367431640625')).not.toHaveLength(0);
  });

  it('sends the unrounded memory and shared memory back', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision(withMemory('200000000'));
    await imageVersionSelected();
    await resourcesShown();
    await settle();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input.resourceSlots).toEqual([
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '200000000' },
    ]);
    expect(input.resourceOpts).toEqual({ shmem: '1048577' });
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

  it('adds no shared memory to a revision that had none', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({
      currentRevision: { ...REVISION, resourceOpts: null },
    });
    await imageVersionSelected();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    const { resourceOpts: _resourceOpts, ...rest } = UNCHANGED;
    expect(input).toEqual(rest);
  });

  // 64 MiB equals the default the untouched field shows.
  it('sends the shared memory of a preset chosen on a revision that had none', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision(
      { currentRevision: { ...REVISION, resourceOpts: null } },
      { presets: [preset(67108864)] },
    );
    await imageVersionSelected();
    await settle();
    await choosePreset(user);
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input.resourceOpts).toEqual({ shmem: '67108864' });
  });

  it('does not send another image until the user accepts it', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({
      currentRevision: {
        ...REVISION,
        image: { ...REVISION.image, tag: '0.9' },
      },
    });
    expect(
      await screen.findByText('deployment.PreviousImageUnavailable'),
    ).toBeInTheDocument();
    const add = screen.getByRole('button', { name: 'deployment.AddRevision' });
    await user.click(add);
    expect(
      await screen.findByText('deployment.ConfirmReplacementImage'),
    ).toBeInTheDocument();
    expect(
      operationNamed(environment, 'GeneralDeploymentModalAddMutation'),
    ).toBeUndefined();

    await user.click(
      screen.getByRole('checkbox', { name: 'deployment.UseSelectedImage' }),
    );
    await user.click(add);

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input).toEqual(UNCHANGED);
  });

  it('asks again after the typed name of an unlisted image is emptied', async () => {
    login.allowManualImageName = true;
    const user = userEvent.setup();
    const environment = await renderAddRevision({
      currentRevision: {
        ...REVISION,
        image: { ...REVISION.image, tag: '0.9' },
      },
    });
    await user.clear(
      await screen.findByDisplayValue('cr.example.io/apps/web-app:0.9@x86_64'),
    );
    expect(
      await screen.findByText('deployment.PreviousImageUnavailable'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    expect(
      await screen.findByText('deployment.ConfirmReplacementImage'),
    ).toBeInTheDocument();
    expect(
      operationNamed(environment, 'GeneralDeploymentModalAddMutation'),
    ).toBeUndefined();
    login.allowManualImageName = false;
  });

  it('adds the first revision of a deployment that has none', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({ currentRevision: null });
    await imageVersionSelected();
    await user.type(
      screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
      '8080',
    );
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input).toEqual({
      imageId: IMAGE_ID,
      ports: [{ port: 8080, protocol: 'HTTP' }],
      clusterMode: 'SINGLE_NODE',
      clusterSize: 1,
      resourceSlots: [
        { slotName: 'cpu', quantity: '1' },
        { slotName: 'mem', quantity: '134217728' },
      ],
      resourceOpts: { shmem: '67108864' },
      activate: true,
    });
  });

  it('says why no revision can be added when the group cannot be read', async () => {
    await renderAddRevision({ resourceGroup: null });

    expect(
      await screen.findByText('deployment.ResourceGroupUnreadable'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('announces what of the previous revision is left out', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({
      currentRevision: {
        ...REVISION,
        mounts: [{ ...REVISION.mounts[0], vfolderId: null }],
      },
    });
    await imageVersionSelected();
    expect(
      screen.getByText('deployment.PurgedFolderMountDropped'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    const { mounts: _mounts, ...rest } = UNCHANGED;
    expect(input).toEqual(rest);
  });

  it('starts again from the revision it is reopened with', async () => {
    const user = userEvent.setup();
    const environment = await renderReopenable();

    await user.click(screen.getByRole('button', { name: 'open-other' }));
    await imageVersionSelected();
    expect(command()).toHaveValue('npm run other');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await user.click(screen.getByRole('button', { name: 'open-current' }));
    await imageVersionSelected();
    expect(command()).toHaveValue('npm run start');
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input).toEqual(UNCHANGED);
  });

  it('keeps the revision it opened with when the current one moves', async () => {
    const user = userEvent.setup();
    const environment = await renderReopenable();

    await user.click(screen.getByRole('button', { name: 'open-current' }));
    await imageVersionSelected();
    act(() => {
      commitLocalUpdate(environment, (store) => {
        store
          .get('deployment-node')
          ?.setLinkedRecord(store.get('revision-3')!, 'currentRevision');
      });
    });
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input).toEqual(UNCHANGED);
  });

  const [CUDA, ROCM] = REVISION.resourceSlots.slice(2);

  // An image with no accelerator label: the form holds 0 for the first one.
  it.each([
    ['one kind', true, [CUDA]],
    ['two kinds', true, [CUDA, ROCM]],
    ['one kind, custom allocation off', false, [CUDA]],
  ])(
    'keeps the accelerators of an unchanged image: %s',
    async (_case, allowsCustom, accelerators) => {
      login.allowCustomResourceAllocation = allowsCustom;
      const user = userEvent.setup();
      const resourceSlots = [
        ...REVISION.resourceSlots.slice(0, 2),
        ...accelerators,
      ];
      const environment = await renderAddRevision(
        { currentRevision: { ...REVISION, resourceSlots } },
        { accelerators: [] },
      );
      await imageVersionSelected();
      await user.clear(command());
      await user.type(command(), 'node server.js');
      expect(
        await screen.findByText('deployment.OtherAcceleratorsKept'),
      ).toBeInTheDocument();
      await user.click(
        screen.getByRole('button', { name: 'deployment.AddRevision' }),
      );

      const { input } = await sentInput(
        environment,
        'GeneralDeploymentModalAddMutation',
      );
      expect(input).toEqual({
        ...UNCHANGED,
        startupCommand: 'node server.js',
        resourceSlots,
      });
      login.allowCustomResourceAllocation = true;
    },
  );

  it('says which accelerators another image cannot use, and leaves them out', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision(
      {
        currentRevision: {
          ...REVISION,
          image: { ...REVISION.image, tag: '0.9' },
        },
      },
      { accelerators: [] },
    );
    expect(
      await screen.findByText('deployment.AcceleratorsDropped'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.OtherAcceleratorsKept'),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('checkbox', { name: 'deployment.UseSelectedImage' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );

    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalAddMutation',
    );
    expect(input).toEqual({
      ...UNCHANGED,
      resourceSlots: REVISION.resourceSlots.slice(0, 2),
    });
  });

  const fillCreate = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    await user.type(
      screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
      '8080',
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
  };

  // A typed image name is looked up before the mutation.
  const typeImageName = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(
      screen.getByRole('textbox', { name: /ManualImageName|environments/i }),
      'cr.example.io/apps/other:9',
    );
    await settle();
  };

  const answerImageLookup = (environment: RelayMockEnvironment) =>
    act(async () => {
      for (const operation of environment.mock.getAllOperations()) {
        if (
          operation.request.node.params.name ===
          'GeneralDeploymentModalManualImageQuery'
        ) {
          environment.mock.resolve(
            operation,
            MockPayloadGenerator.generate(operation),
          );
        }
      }
    });

  const operationsNamed = (environment: RelayMockEnvironment, name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.params.name === name);

  it('sends one create when the button is pressed twice during a lookup', async () => {
    const user = userEvent.setup();
    login.allowManualImageName = true;
    const environment = renderCreate({ holdsImageLookup: true });
    await fillCreate(user);
    await typeImageName(user);
    const create = screen.getByRole('button', { name: 'button.Create' });
    await user.click(create);
    await user.click(create);
    await answerImageLookup(environment);

    expect(
      operationsNamed(environment, 'GeneralDeploymentModalCreateMutation'),
    ).toHaveLength(1);
    login.allowManualImageName = false;
  });

  it('sends nothing when the screen leaves during a lookup', async () => {
    const user = userEvent.setup();
    login.allowManualImageName = true;
    const environment = renderCreate({ holdsImageLookup: true });
    await fillCreate(user);
    await typeImageName(user);
    await user.click(screen.getByRole('button', { name: 'button.Create' }));
    cleanup();
    await answerImageLookup(environment);

    expect(
      operationsNamed(environment, 'GeneralDeploymentModalCreateMutation'),
    ).toHaveLength(0);
    login.allowManualImageName = false;
  });

  it('does not blame the group name when no group is chosen', async () => {
    const user = userEvent.setup();
    renderCreate();
    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await imageVersionSelected();
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    expect(
      (await screen.findAllByText(/session\.ResourceGroup|resourceGroupId/))
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByText('deployment.ResourceGroupNameNotRead'),
    ).not.toBeInTheDocument();
  });

  const [, , KEPT_CUDA, KEPT_ROCM] = REVISION.resourceSlots;
  const BASE_SLOTS = REVISION.resourceSlots.slice(0, 2);

  const pickSecondImage = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(document.getElementById('environments_version')!);
    await user.click(screen.getByRole('option', { name: /2\.0/ }));
  };

  const addRevision = async (
    user: ReturnType<typeof userEvent.setup>,
    environment: RelayMockEnvironment,
  ) => {
    await user.click(
      screen.getByRole('button', { name: 'deployment.AddRevision' }),
    );
    return (await sentInput(environment, 'GeneralDeploymentModalAddMutation'))
      .input;
  };

  it.each([
    ['rocm only', ['rocm'], [KEPT_ROCM], true],
    ['every accelerator', ['*'], [KEPT_CUDA, KEPT_ROCM], false],
  ])(
    'sends the previous accelerators an image picked after an unlabelled one supports: %s',
    async (_case, supports, accelerators, warns) => {
      const user = userEvent.setup();
      const environment = await renderAddRevision(
        {},
        { accelerators: [], secondImage: supports },
      );
      await imageVersionSelected();
      await settle();
      await pickSecondImage(user);
      await settle();
      expect(
        screen.queryAllByText('deployment.AcceleratorsDropped'),
      ).toHaveLength(warns ? 1 : 0);

      const input = await addRevision(user, environment);
      expect(input.imageId).toBe(SECOND_IMAGE_ID);
      expect(input.resourceSlots).toEqual([...BASE_SLOTS, ...accelerators]);
    },
  );

  it('sends the previous amount when the form switches the type for a new image', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({}, { secondImage: ['rocm'] });
    await imageVersionSelected();
    await settle();
    await pickSecondImage(user);
    await settle();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual([...BASE_SLOTS, KEPT_ROCM]);
  });

  it('keeps the previous accelerators for a typed image name', async () => {
    login.allowManualImageName = true;
    const user = userEvent.setup();
    const environment = await renderAddRevision({}, { accelerators: [] });
    await imageVersionSelected();
    await settle();
    await user.type(
      screen.getByRole('textbox', { name: /ManualImageName|environments/i }),
      'cr.example.io/apps/other:1@x86_64',
    );
    await settle();
    expect(
      screen.getByText('deployment.OtherAcceleratorsKept'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.AcceleratorsDropped'),
    ).not.toBeInTheDocument();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual(REVISION.resourceSlots);
    login.allowManualImageName = false;
  });

  it('warns when an image picked later cannot use the chosen accelerator', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({}, { secondImage: [] });
    await imageVersionSelected();
    await settle();
    await user.clear(acceleratorInput());
    await user.type(acceleratorInput(), '3');
    await user.tab();
    await pickSecondImage(user);
    await settle();
    expect(
      screen.getByText('deployment.AcceleratorsDropped'),
    ).toBeInTheDocument();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual(BASE_SLOTS);
  });

  it('keeps warning while a chosen accelerator stays at zero on a supporting image', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({}, { secondImage: [] });
    await imageVersionSelected();
    await settle();
    await user.clear(acceleratorInput());
    await user.type(acceleratorInput(), '3');
    await user.tab();
    await pickSecondImage(user);
    await settle();
    await user.click(document.getElementById('environments_version')!);
    await user.click(screen.getByRole('option', { name: /1\.4/ }));
    await settle();
    expect(acceleratorInput()).toHaveValue('0');
    expect(
      screen.getByText('deployment.AcceleratorsDropped'),
    ).toBeInTheDocument();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual([...BASE_SLOTS, KEPT_ROCM]);
  });

  it('warns about the accelerator of a preset the image cannot use', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision(
      {
        currentRevision: { ...REVISION, resourceSlots: BASE_SLOTS },
      },
      {
        accelerators: [],
        presets: [
          preset(67108864, [{ slotName: 'cuda.device', quantity: '1' }]),
        ],
      },
    );
    await imageVersionSelected();
    await settle();
    await choosePreset(user);
    await settle();

    const input = await addRevision(user, environment);
    // The preset's sizes go; the form zeroes its accelerator, which is said.
    expect(input.resourceSlots).toEqual([
      { slotName: 'cpu', quantity: '1' },
      { slotName: 'mem', quantity: '1073741824' },
    ]);
    expect(
      screen.getByText('deployment.AcceleratorsDropped'),
    ).toBeInTheDocument();
  });

  it('sends no first accelerator the user set to zero', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision();
    await imageVersionSelected();
    await settle();
    await user.clear(acceleratorInput());
    await user.type(acceleratorInput(), '0');
    await user.tab();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual([...BASE_SLOTS, KEPT_ROCM]);
    expect(
      screen.queryByText('deployment.AcceleratorsDropped'),
    ).not.toBeInTheDocument();
  });

  it('sends nothing of a kind the user chose and set to zero', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision();
    await imageVersionSelected();
    await settle();
    await user.click(
      screen
        .getAllByRole('button', { expanded: false })
        .find((button) => button.textContent?.startsWith('GPU'))!,
    );
    // Both kinds are labelled `GPU`; the second one is ROCm.
    await user.click(screen.getAllByRole('option', { name: 'GPU' })[1]);
    await settle();
    await user.clear(acceleratorInput());
    await user.type(acceleratorInput(), '0');
    await user.tab();
    await settle();
    expect(
      screen.queryByText('deployment.OtherAcceleratorsKept'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('deployment.AcceleratorsDropped'),
    ).not.toBeInTheDocument();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual(BASE_SLOTS);
  });

  it('sends the other kind the user chose', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision();
    await imageVersionSelected();
    await settle();
    // The type select is the addon of the number field.
    await user.click(
      screen
        .getAllByRole('button', { expanded: false })
        .find((button) => button.textContent?.startsWith('GPU'))!,
    );
    // Both kinds are labelled `GPU`; the second one is ROCm.
    await user.click(screen.getAllByRole('option', { name: 'GPU' })[1]);
    await settle();

    const input = await addRevision(user, environment);
    expect(input.resourceSlots).toEqual([
      ...BASE_SLOTS,
      { slotName: 'rocm.device', quantity: '1' },
    ]);
  });
});

describe('general deployment window with GPU memory', () => {
  const slots = RESOURCE_SLOTS as Record<string, object>;
  const kept = { ...slots };

  beforeAll(() => {
    delete slots['cuda.device'];
    delete slots['rocm.device'];
    slots['cuda.mem'] = {
      human_readable_name: 'GPU memory',
      display_unit: 'GiB',
      number_format: { binary: true },
    };
  });
  afterAll(() => {
    delete slots['cuda.mem'];
    Object.assign(slots, kept);
  });

  const gpuMemory = (quantity: string) => ({
    ...REVISION,
    resourceSlots: [
      ...REVISION.resourceSlots.slice(0, 2),
      { slotName: 'cuda.mem', quantity },
    ],
  });
  const typeGiB = async (
    user: ReturnType<typeof userEvent.setup>,
    amount: string,
  ) => {
    await user.clear(acceleratorInput());
    await user.type(acceleratorInput(), amount);
    await user.tab();
    await settle();
  };
  const sentGpuMemory = async (
    user: ReturnType<typeof userEvent.setup>,
    environment: RelayMockEnvironment,
    button: string,
    mutation: string,
  ) => {
    await user.click(screen.getByRole('button', { name: button }));
    const { input } = await sentInput(environment, mutation);
    return (input.initialRevision ?? input).resourceSlots.find(
      (slot: { slotName: string }) => slot.slotName === 'cuda.mem',
    );
  };

  it('creates a deployment with 16 GiB sent in bytes', async () => {
    const user = userEvent.setup();
    const environment = renderCreate();
    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    await user.type(
      screen.getByRole('spinbutton', { name: 'deployment.Port 1' }),
      '8080',
    );
    await resourcesShown();
    await settle();
    await typeGiB(user, '16');

    expect(
      await sentGpuMemory(
        user,
        environment,
        'button.Create',
        'GeneralDeploymentModalCreateMutation',
      ),
    ).toEqual({ slotName: 'cuda.mem', quantity: '17179869184' });
  });

  it.each([
    ['17179869184', '16'],
    ['1610612736', '1.5'],
  ])(
    'shows %s bytes of the previous revision as %s GiB and sends them unchanged',
    async (quantity, shown) => {
      const user = userEvent.setup();
      const environment = await renderAddRevision({
        currentRevision: gpuMemory(quantity),
      });
      await imageVersionSelected();
      await resourcesShown();
      await settle();
      expect(acceleratorInput()).toHaveValue(shown);

      expect(
        await sentGpuMemory(
          user,
          environment,
          'deployment.AddRevision',
          'GeneralDeploymentModalAddMutation',
        ),
      ).toEqual({ slotName: 'cuda.mem', quantity });
    },
  );

  it('sends a changed amount in bytes', async () => {
    const user = userEvent.setup();
    const environment = await renderAddRevision({
      currentRevision: gpuMemory('8589934592'),
    });
    await imageVersionSelected();
    await resourcesShown();
    await settle();
    await typeGiB(user, '16');

    expect(
      await sentGpuMemory(
        user,
        environment,
        'deployment.AddRevision',
        'GeneralDeploymentModalAddMutation',
      ),
    ).toEqual({ slotName: 'cuda.mem', quantity: '17179869184' });
  });
});

describe('who reaches each port of a new general deployment', () => {
  // A form ready to create, with the ports given.
  const fillCreate = async (
    user: ReturnType<typeof userEvent.setup>,
    server?: Server,
    ports: string[] = ['8080'],
  ) => {
    const environment = renderCreate(server);
    await user.type(
      await screen.findByPlaceholderText('deployment.NamePlaceholder'),
      'docs-web',
    );
    await user.click(screen.getByRole('button', { name: 'pick-group' }));
    await imageVersionSelected();
    for (const [index, port] of ports.entries()) {
      if (index) {
        await user.click(
          screen.getByRole('button', { name: 'deployment.AddPort' }),
        );
      }
      await user.type(
        screen.getByRole('spinbutton', {
          name: `deployment.Port ${index + 1}`,
        }),
        port,
      );
      // The number input keeps the value to itself until it loses the focus.
      await user.tab();
    }
    await resourcesShown();
    return environment;
  };
  const access = (port: string) =>
    screen.getByRole('radiogroup', { name: `appAddress.Access ${port}, HTTP` });
  const choose = (
    user: ReturnType<typeof userEvent.setup>,
    port: string,
    name: string,
  ) => user.click(within(access(port)).getByRole('radio', { name }));
  const create = async (
    user: ReturnType<typeof userEvent.setup>,
    environment: RelayMockEnvironment,
  ) => {
    await user.click(screen.getByRole('button', { name: 'button.Create' }));
    const { input } = await sentInput(
      environment,
      'GeneralDeploymentModalCreateMutation',
    );
    return input;
  };

  it('asks for sign-in on the first port and previews its address', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user, undefined, ['8080', '9000']);

    expect(
      screen.getByText('https://appAddress.AutomaticName.apps.example.com'),
    ).toBeInTheDocument();
    expect(
      within(access('9000')).getByRole('radio', {
        name: 'appAddress.NoAddress',
      }),
    ).toBeChecked();
    const input = await create(user, environment);
    expect(input.ingressFrontends).toEqual([
      { targetPort: 8080, ingressGatewayGroupId: 'AUTHENTICATED-group' },
    ]);
    expect(input).not.toHaveProperty('openToPublic');
    expect(input).not.toHaveProperty('routePort');
  });

  it('sends the public group of a port opened to the public', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user);

    await choose(user, '8080', 'ingressGatewayGroup.Public');

    expect((await create(user, environment)).ingressFrontends).toEqual([
      { targetPort: 8080, ingressGatewayGroupId: 'PUBLIC-group' },
    ]);
  });

  it('sends an empty list when no port has an address', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user);

    await choose(user, '8080', 'appAddress.NoAddress');

    expect((await create(user, environment)).ingressFrontends).toEqual([]);
  });

  it('says why a port cannot be public without a public group', async () => {
    const user = userEvent.setup();
    await fillCreate(user, { groups: ['AUTHENTICATED'] });

    expect(
      within(access('8080')).getByRole('radio', {
        name: 'ingressGatewayGroup.Public',
      }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('appAddress.NoPublicGroup')).toBeInTheDocument();
  });

  it('keeps a port without an address protocol out of the list', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user, undefined, ['22', '8080']);

    await user.click(
      screen.getByRole('button', { name: /deployment\.Protocol 1/ }),
    );
    await user.click(await screen.findByRole('option', { name: 'TCP' }));

    expect(
      screen.getByText('appAddress.ProtocolHasNoAddress'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('radiogroup', { name: /appAddress\.Access/ }),
    ).toHaveLength(1);
    expect((await create(user, environment)).ingressFrontends).toEqual([
      { targetPort: 8080, ingressGatewayGroupId: 'AUTHENTICATED-group' },
    ]);
  });

  it('shows a name in use on the field of the port it was sent for', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user, undefined, ['8080', '9000']);
    await choose(user, '8080', 'appAddress.NoAddress');
    await choose(user, '9000', 'ingressGatewayGroup.Authenticated');
    await user.click(
      screen.getByRole('button', { name: 'appAddress.DetailedSettings' }),
    );
    await user.type(
      await screen.findByRole('textbox', { name: 'appAddress.AddressName' }),
      'taken',
    );
    const input = await create(user, environment);
    expect(input.ingressFrontends).toEqual([
      {
        targetPort: 9000,
        ingressGatewayGroupId: 'AUTHENTICATED-group',
        subdomain: 'taken',
      },
    ]);

    await act(async () => {
      environment.mock.reject(
        operationNamed(environment, 'GeneralDeploymentModalCreateMutation')!,
        {
          message: 'in use',
          source: {
            errors: [
              {
                message: 'in use',
                extensions: {
                  errors: [
                    {
                      field: 'ingressFrontends[0].subdomain',
                      rule: 'in_use',
                    },
                  ],
                },
              },
            ],
          },
        } as unknown as Error,
      );
    });

    const name = screen.getByRole('textbox', {
      name: 'appAddress.AddressName',
    });
    expect(await screen.findByText('appAddress.NameInUse')).toBeInTheDocument();
    expect(name).toHaveValue('taken');
    expect(name).toHaveAttribute('aria-invalid', 'true');
  });

  // The answer of a create refused for one of the values sent.
  const refuseCreate = (
    environment: RelayMockEnvironment,
    field: string,
    rule: string,
  ) =>
    act(async () => {
      environment.mock.reject(
        operationNamed(environment, 'GeneralDeploymentModalCreateMutation')!,
        {
          message: 'refused by the server',
          source: {
            errors: [
              {
                message: 'refused by the server',
                extensions: { errors: [{ field, rule }] },
              },
            ],
          },
        } as unknown as Error,
      );
    });

  it('drops the error of a port in use once the port changes', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user);
    await user.click(
      screen.getByRole('button', { name: 'appAddress.DetailedSettings' }),
    );
    const port = await screen.findByRole('spinbutton', {
      name: 'appAddress.Port',
    });
    await user.type(port, '10443');
    await user.tab();
    await create(user, environment);
    await refuseCreate(environment, 'ingressFrontends[0].port', 'in_use');
    expect(await screen.findByText('appAddress.PortInUse')).toBeInTheDocument();

    await user.clear(port);
    await user.type(port, '10444');
    await user.tab();

    await waitFor(() =>
      expect(
        screen.queryByText('appAddress.PortInUse'),
      ).not.toBeInTheDocument(),
    );
  });

  it('shows a port in use while the settings were closed', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user);
    await create(user, environment);

    await refuseCreate(environment, 'ingressFrontends[0].port', 'in_use');

    expect(await screen.findByText('appAddress.PortInUse')).toBeInTheDocument();
  });

  it('shows a refusal with no field on the row of the port it was sent for', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user, undefined, ['8080', '9000']);
    await choose(user, '8080', 'appAddress.NoAddress');
    await choose(user, '9000', 'ingressGatewayGroup.Authenticated');
    await create(user, environment);

    await refuseCreate(environment, 'ingressFrontends[0]', 'refused');

    // The settings of the second port alone open, with the server's words.
    expect(
      await screen.findByRole('textbox', { name: 'appAddress.AddressName' }),
    ).toBeInTheDocument();
    // The banner at the top says it too; the row's copy follows its control.
    const inRow = () =>
      screen
        .queryAllByText(/refused by the server/)
        .filter(
          (element) =>
            access('9000').compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        );
    expect(inRow()).toHaveLength(1);

    await choose(user, '9000', 'ingressGatewayGroup.Public');
    expect(inRow()).toHaveLength(0);
  });

  it('drops the refusal of the row once the name changes', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user);
    await user.click(
      screen.getByRole('button', { name: 'appAddress.DetailedSettings' }),
    );
    const name = await screen.findByRole('textbox', {
      name: 'appAddress.AddressName',
    });
    await create(user, environment);
    await refuseCreate(environment, 'ingressFrontends[0]', 'refused');
    // The banner at the top says it too; the row's copy follows its control.
    const inRow = () =>
      screen
        .queryAllByText(/refused by the server/)
        .filter(
          (element) =>
            access('8080').compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        );
    expect(inRow()).toHaveLength(1);

    await user.type(name, 'mine');

    expect(inRow()).toHaveLength(0);
  });

  it.each(['number', 'protocol'])(
    'drops the refusal of the row once its port %s changes',
    async (changed) => {
      const user = userEvent.setup();
      const environment = await fillCreate(user);
      await create(user, environment);
      await refuseCreate(environment, 'ingressFrontends[0]', 'refused');
      // The banner at the top says it too.
      const refusals = () =>
        screen.queryAllByText(/refused by the server/).length;
      const before = refusals();

      if (changed === 'number') {
        const port = screen.getByRole('spinbutton', {
          name: 'deployment.Port 1',
        });
        await user.clear(port);
        await user.type(port, '9090');
        await user.tab();
      } else {
        await user.click(
          screen.getByRole('button', { name: /deployment\.Protocol 1/ }),
        );
        await user.click(
          await screen.findByRole('option', { name: 'PREOPEN' }),
        );
      }

      await waitFor(() => expect(refusals()).toBe(before - 1));
    },
  );

  it('shows no address when the groups are unread and the first port is TCP', async () => {
    const user = userEvent.setup();
    const environment = await fillCreate(user, { groups: null }, [
      '22',
      '8080',
    ]);

    await user.click(
      screen.getByRole('button', { name: /deployment\.Protocol 1/ }),
    );
    await user.click(await screen.findByRole('option', { name: 'TCP' }));

    expect(
      within(access('8080')).getByRole('radio', {
        name: 'appAddress.NoAddress',
      }),
    ).toBeChecked();
    expect(await create(user, environment)).not.toHaveProperty(
      'ingressFrontends',
    );
  });

  it('offers no detailed settings when the groups are unread', async () => {
    const user = userEvent.setup();
    await fillCreate(user, { groups: null });

    expect(
      screen.queryByRole('button', { name: 'appAddress.DetailedSettings' }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['as it is', undefined],
    ['turned off', []],
  ])(
    'leaves the addresses to the server when the groups are unread and the access is %s',
    async (change, sent) => {
      const user = userEvent.setup();
      const environment = await fillCreate(user, { groups: null });

      expect(
        screen.getByText('appAddress.GroupsUnreadable'),
      ).toBeInTheDocument();
      if (change === 'turned off') {
        await choose(user, '8080', 'appAddress.NoAddress');
      }

      expect((await create(user, environment)).ingressFrontends).toEqual(sent);
    },
  );
});
