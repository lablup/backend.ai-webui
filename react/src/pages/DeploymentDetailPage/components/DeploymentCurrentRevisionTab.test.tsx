/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentRevisionDetail from '../../../components/DeploymentRevisionDetail';
import DeploymentCurrentRevisionTab from './DeploymentCurrentRevisionTab';
import '@testing-library/jest-dom';
import {
  fireEvent,
  render,
  screen,
  within,
  type RenderResult,
} from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// `t` returns the key, followed by its options when there are any.
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: object) =>
      options ? `${key}:${JSON.stringify(options)}` : key,
  }),
}));
vi.mock('../../../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({ allowCustomModelDefinitionPath: true }),
}));
vi.mock('../../../components/FolderLink', () => ({ default: () => null }));
vi.mock('../../../components/SourceCodeView', async () => {
  const React = await import('react');
  return {
    default: ({ children }: { children: string }) =>
      React.createElement('pre', null, children),
  };
});
vi.mock('../../../components/DeploymentRevisionDetailDrawer', () => ({
  default: () => null,
}));

const REVISION_ID = '5a8f3c1e-0000-4000-8000-000000000007';

const REVISION = {
  id: 'revision-7',
  fieldId: REVISION_ID,
  revisionNumber: 7,
  createdAt: '2026-12-18T00:00:00Z',
  revisionPresetId: null,
  revisionPreset: null,
  clusterConfig: { mode: 'SINGLE_NODE', size: 1 },
  resourceSlots: [
    { slotName: 'cpu', quantity: '8' },
    { slotName: 'cuda.device', quantity: '1' },
  ],
  resourceConfig: {
    resourceOpts: { entries: [{ name: 'shmem', value: '1g' }] },
  },
  modelRuntimeConfig: {
    runtimeVariant: { name: 'vllm' },
    inferenceRuntimeConfig: { tensor_parallel: 1 },
    environ: { entries: [{ name: 'VLLM_LOGGING_LEVEL', value: 'INFO' }] },
    runtimeVariantPresetValues: [
      {
        presetId: 'preset-value-1',
        value: '16384',
        preset: {
          name: 'max_model_len',
          displayName: 'Max Model Length',
          targetSpec: { key: '--max-model-len' },
        },
      },
    ],
  },
  modelMountConfig: {
    vfolderId: 'model-folder-id',
    mountDestination: '/models',
    definitionPath: 'model-definition.yaml',
    subpath: null,
    vfolder: { id: 'model-folder', name: 'qwen3-8b' },
  },
  extraMounts: [
    {
      vfolderId: 'extra-folder-id',
      mountDestination: '/data',
      mountPerm: 'READ_ONLY',
      vfolder: { id: 'extra-folder', name: 'datasets' },
    },
  ],
  modelDefinition: {
    models: [
      {
        name: 'qwen3-8b',
        modelPath: '/models/qwen3-8b',
        service: {
          command: 'vllm serve /models/qwen3-8b',
          startCommand: null,
          shell: '/bin/bash',
          port: 8000,
          preStartActions: [{ action: 'write_file', args: { path: '/tmp/a' } }],
          healthCheck: {
            enable: true,
            path: '/health',
            initialDelay: 60,
            maxRetries: 3,
            interval: 10,
            maxWaitTime: 15,
            expectedStatusCode: 200,
          },
        },
      },
    ],
  },
};

const IDENTITY_LABELS = [
  'deployment.RevisionNumber',
  'modelService.RevisionID',
  'general.CreatedAt',
];
const TOTAL_LABEL =
  'deployment.revisionSettings.TotalForReplicas:{"replicaCount":3}';

const TabHarness = (props: {
  editDisabledReason?: string;
  onEditRevision: () => void;
}) => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentCurrentRevisionTabTestQuery @relay_test_operation {
        deployment(id: "deployment-0000") {
          ...DeploymentCurrentRevisionTab_deployment
        }
      }
    `,
    {},
  );
  return (
    <DeploymentCurrentRevisionTab
      deploymentFrgmt={data.deployment}
      {...props}
    />
  );
};

const FlatHarness = () => {
  const data = useLazyLoadQuery<any>(
    graphql`
      query DeploymentCurrentRevisionTabFlatTestQuery @relay_test_operation {
        revision(id: "revision-7") {
          ...DeploymentRevisionDetail_revision
        }
      }
    `,
    {},
  );
  return <DeploymentRevisionDetail revisionFrgmt={data.revision} />;
};

const renderWith = (
  element: React.ReactElement,
  revision: Record<string, unknown>,
): RenderResult => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ModelDeployment: () => ({
        replicaState: { desiredReplicaCount: 3 },
        currentRevision: revision,
        deployingRevision: null,
      }),
      ModelRevision: () => revision,
    }),
  );
  return render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>{element}</Suspense>
    </RelayEnvironmentProvider>,
  );
};

const renderTab = (
  revision: Record<string, unknown> = REVISION,
  editDisabledReason?: string,
) => {
  const onEditRevision = vi.fn();
  const result = renderWith(
    <TabHarness
      editDisabledReason={editDisabledReason}
      onEditRevision={onEditRevision}
    />,
    revision,
  );
  return { ...result, onEditRevision };
};

const labelsIn = (element: HTMLElement) =>
  Array.from(element.querySelectorAll('dt')).map((dt) => dt.textContent ?? '');

const groupLabels = () =>
  Object.fromEntries(
    screen
      .getAllByRole('group')
      .map((group) => [group.getAttribute('aria-label'), labelsIn(group)]),
  );

describe('DeploymentCurrentRevisionTab (#12031)', () => {
  it('puts every field of the flat view in exactly one of three groups, and the revision itself in the header', async () => {
    const flat = renderWith(<FlatHarness />, REVISION);
    await screen.findByText('deployment.ModelFolder');
    const flatLabels = labelsIn(flat.container);
    flat.unmount();

    renderTab();
    await screen.findByText('deployment.step.ModelAndRuntime');
    const groups = groupLabels();
    expect(Object.keys(groups)).toEqual([
      'deployment.step.ModelAndRuntime',
      'deployment.revisionSettings.EnvironmentAndResources',
      'deployment.revisionSettings.HealthCheckAndAdvanced',
    ]);
    const groupedLabels = Object.values(groups).flat();
    const settingLabels = flatLabels.filter(
      (label) => !IDENTITY_LABELS.includes(label),
    );
    expect(settingLabels.length).toBeGreaterThan(15);
    for (const label of settingLabels) {
      expect(groupedLabels.filter((grouped) => grouped === label)).toHaveLength(
        1,
      );
    }
    expect(
      groupedLabels.filter((label) => label !== TOTAL_LABEL).sort(),
    ).toEqual([...settingLabels].sort());
    for (const label of IDENTITY_LABELS) {
      expect(groupedLabels).not.toContain(label);
    }
    // The same groups as the editor's sections; the start command, port and
    // shell are its service configuration, in Model and runtime.
    expect(groups['deployment.step.ModelAndRuntime']).toEqual(
      expect.arrayContaining([
        'deployment.ModelFolder',
        'deployment.RuntimeVariant',
        'deployment.Image',
        'modelService.RuntimeParamTitle',
        'modelService.StartCommand',
        'modelService.Port',
        'modelService.Shell',
      ]),
    );
    expect(
      groups['deployment.revisionSettings.EnvironmentAndResources'],
    ).toEqual(
      expect.arrayContaining([
        'deployment.Environ',
        'session.launcher.ResourceAllocation',
        TOTAL_LABEL,
        'deployment.ClusterMode',
      ]),
    );
    expect(
      groups['deployment.revisionSettings.HealthCheckAndAdvanced'],
    ).toEqual(
      expect.arrayContaining([
        'modelService.HealthCheck',
        'modelService.PreStartActions',
        'deployment.ModelDefinitionPath',
        'deployment.AdditionalMounts',
      ]),
    );
    expect(
      groups['deployment.revisionSettings.HealthCheckAndAdvanced'],
    ).not.toContain('modelService.StartCommand');

    // The revision number, ID and creation time sit in the header.
    expect(
      screen.getByText(
        'deployment.revisionSettings.CurrentRevisionNumber:{"revisionNumber":7}',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(REVISION_ID)).toBeInTheDocument();
    expect(screen.getByText(/^general\.CreatedAt: /)).toBeInTheDocument();
  });

  it('totals the resources over the desired replicas and the containers of each', async () => {
    renderTab({ ...REVISION, clusterConfig: { mode: 'MULTI_NODE', size: 2 } });
    const total = (await screen.findByText(TOTAL_LABEL)).closest('div');
    expect(total).not.toBeNull();
    // 1g of shared memory per container × 2 containers × 3 replicas.
    expect(
      screen.getByText('(resourcePreset.SharedMemory 6 GiB)'),
    ).toBeInTheDocument();
    // 8 CPU per container × 2 containers × 3 replicas.
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(
      screen.getByText(
        'deployment.revisionSettings.ContainersPerReplica:{"containerCount":2}',
      ),
    ).toBeInTheDocument();
  });

  it('finds the resource rows by the quantities they show, each row by its own', async () => {
    renderTab();
    await screen.findByText(TOTAL_LABEL);
    const search = screen.getByRole('textbox', {
      name: 'deployment.revisionSettings.SearchSettings',
    });
    const resourceLabels = () =>
      groupLabels()['deployment.revisionSettings.EnvironmentAndResources'] ??
      [];

    // 8 CPU per replica.
    fireEvent.change(search, { target: { value: '8' } });
    expect(resourceLabels()).toContain('session.launcher.ResourceAllocation');
    expect(resourceLabels()).not.toContain(TOTAL_LABEL);

    // 8 CPU × 3 desired replicas.
    fireEvent.change(search, { target: { value: '24' } });
    expect(resourceLabels()).toEqual([TOTAL_LABEL]);

    // A slot name keeps both rows.
    fireEvent.change(search, { target: { value: 'cuda.device' } });
    expect(resourceLabels()).toEqual([
      'session.launcher.ResourceAllocation',
      TOTAL_LABEL,
    ]);
  });

  it('finds a row by a label it shows next to its value', async () => {
    renderTab({
      ...REVISION,
      clusterConfig: { mode: 'MULTI_NODE', size: 2 },
      modelMountConfig: { ...REVISION.modelMountConfig, subpath: 'weights' },
    });
    await screen.findByText('deployment.step.ModelAndRuntime');
    const search = screen.getByRole('textbox', {
      name: 'deployment.revisionSettings.SearchSettings',
    });

    fireEvent.change(search, { target: { value: 'modelService.Subpath' } });
    expect(Object.values(groupLabels()).flat()).toEqual([
      'deployment.ModelFolder',
    ]);

    fireEvent.change(search, { target: { value: 'ContainersPerReplica' } });
    expect(Object.values(groupLabels()).flat()).toEqual([TOTAL_LABEL]);
  });

  it('narrows the groups to the settings whose label or value matches the search, and says when none does', async () => {
    renderTab();
    await screen.findByText('deployment.step.ModelAndRuntime');
    const search = screen.getByRole('textbox', {
      name: 'deployment.revisionSettings.SearchSettings',
    });

    const marks = () =>
      Array.from(
        document.querySelectorAll('.uic-text-highlighter__match'),
        (mark) => mark.textContent,
      );

    // A value that is not plain text: the runtime parameter's argument key,
    // marked in the row that shows it.
    fireEvent.change(search, { target: { value: '--max-model-len' } });
    expect(groupLabels()).toEqual({
      'deployment.step.ModelAndRuntime': ['modelService.RuntimeParamTitle'],
    });
    expect(marks()).toEqual(['--max-model-len']);

    // A mount destination inside the additional mounts.
    fireEvent.change(search, { target: { value: '/data' } });
    expect(groupLabels()).toEqual({
      'deployment.revisionSettings.HealthCheckAndAdvanced': [
        'deployment.AdditionalMounts',
      ],
    });
    expect(marks()).toEqual(['/data']);

    fireEvent.change(search, { target: { value: 'single_node' } });
    expect(marks()).toEqual(['SINGLE_NODE']);

    // A plain value is highlighted where it matches.
    fireEvent.change(search, { target: { value: '/health' } });
    expect(groupLabels()).toEqual({
      'deployment.revisionSettings.HealthCheckAndAdvanced': [
        'modelService.HealthCheck',
      ],
    });
    expect(
      document.querySelector('.uic-text-highlighter__match'),
    ).toHaveTextContent('/health');

    // A label matches too, case aside.
    fireEvent.change(search, { target: { value: 'initialdelay' } });
    expect(groupLabels()).toEqual({
      'deployment.revisionSettings.HealthCheckAndAdvanced': [
        'modelService.InitialDelay',
      ],
    });

    fireEvent.change(search, { target: { value: 'VLLM_LOGGING' } });
    expect(groupLabels()).toEqual({
      'deployment.revisionSettings.EnvironmentAndResources': [
        'deployment.Environ',
      ],
    });

    fireEvent.change(search, { target: { value: 'no-such-setting' } });
    expect(screen.queryAllByRole('group')).toHaveLength(0);
    expect(
      screen.getByText(
        'deployment.revisionSettings.NoMatchingSettings:{"keyword":"no-such-setting"}',
      ),
    ).toBeInTheDocument();

    fireEvent.change(search, { target: { value: '' } });
    expect(screen.getAllByRole('group')).toHaveLength(3);
    expect(
      screen.getByText('- Max Model Length (--max-model-len): 16384'),
    ).toBeInTheDocument();
  });

  it('finds a start command and a runtime configuration by the text they show', async () => {
    renderTab({
      ...REVISION,
      modelDefinition: {
        models: [
          {
            ...REVISION.modelDefinition.models[0],
            service: {
              ...REVISION.modelDefinition.models[0].service,
              command: null,
              startCommand: ['python', '-m', 'vllm'],
            },
          },
        ],
      },
    });
    await screen.findByText('deployment.step.ModelAndRuntime');
    const search = screen.getByRole('textbox', {
      name: 'deployment.revisionSettings.SearchSettings',
    });

    // The deprecated token list is shown joined, not as JSON.
    expect(screen.getByText('python -m vllm')).toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'python -m' } });
    expect(groupLabels()).toEqual({
      'deployment.step.ModelAndRuntime': ['modelService.StartCommand'],
    });

    // The configuration is shown indented, with a space after each colon.
    fireEvent.change(search, { target: { value: '"tensor_parallel": 1' } });
    expect(groupLabels()).toEqual({
      'deployment.step.ModelAndRuntime': ['modelService.RuntimeConfiguration'],
    });
  });

  it('names the preset a revision was created from', async () => {
    renderTab({
      ...REVISION,
      revisionPresetId: 'preset-id',
      revisionPreset: { name: 'vLLM default' },
    });
    expect(
      await screen.findByText(
        'deployment.revisionSettings.BasedOnPreset:{"name":"vLLM default"}',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('deployment.revisionSettings.SetDirectly'),
    ).not.toBeInTheDocument();
  });

  it('says a preset is linked even when its name cannot be read', async () => {
    renderTab({
      ...REVISION,
      revisionPresetId: 'preset-id',
      revisionPreset: null,
    });
    expect(
      await screen.findByText(
        'deployment.revisionSettings.BasedOnUnnamedPreset',
      ),
    ).toBeInTheDocument();
  });

  it('says the settings were set directly when no preset is linked', async () => {
    renderTab();
    expect(
      await screen.findByText('deployment.revisionSettings.SetDirectly'),
    ).toBeInTheDocument();
  });

  it("opens the editor from the current revision at each group's Edit", async () => {
    const { onEditRevision } = renderTab();
    const modelGroup = await screen.findByRole('group', {
      name: 'deployment.step.ModelAndRuntime',
    });
    fireEvent.click(
      within(modelGroup).getByRole('button', {
        name: 'deployment.revisionSettings.EditGroup:{"group":"deployment.step.ModelAndRuntime"}',
      }),
    );
    const healthGroup = screen.getByRole('group', {
      name: 'deployment.revisionSettings.HealthCheckAndAdvanced',
    });
    fireEvent.click(
      within(healthGroup).getByRole('button', {
        name: /^deployment\.revisionSettings\.EditGroup/,
      }),
    );
    expect(onEditRevision).toHaveBeenCalledTimes(2);
    expect(onEditRevision.mock.calls[0][0]).toBe(
      onEditRevision.mock.calls[1][0],
    );
    expect(onEditRevision.mock.calls.map((call) => call[1])).toEqual([
      'modelAndRuntime',
      'healthCheckAndAdvanced',
    ]);
    // "Edit Settings" on the card opens the editor from the whole revision.
    expect(
      screen.queryByRole('button', { name: /EditAll|EditSettings/ }),
    ).not.toBeInTheDocument();
  });

  it('disables every Edit with the reason the page gives', async () => {
    const { onEditRevision } = renderTab(
      REVISION,
      'deployment.DeploymentStopped',
    );
    await screen.findByRole('group', {
      name: 'deployment.step.ModelAndRuntime',
    });
    const groupEdits = screen.getAllByRole('button', {
      name: /^deployment\.revisionSettings\.EditGroup/,
    });
    expect(groupEdits).toHaveLength(3);
    // A disabled button with a tooltip stays focusable, so it is `aria-disabled`.
    for (const button of groupEdits) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
    }
    fireEvent.click(groupEdits[0]);
    expect(onEditRevision).not.toHaveBeenCalled();
  });
});
