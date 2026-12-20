/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  diffRevisionSettings,
  revisionSettingsOf,
  type RevisionSettingsContext,
  type RevisionSettingsFormValues,
} from './revisionSettingsDiff';

const FOLDER_ID = '1b4e28ba-2fa1-11d2-883f-0016d3cca427';

const values: RevisionSettingsFormValues = {
  modelFolderId: FOLDER_ID,
  modelMountDestination: '/models',
  runtimeVariantId: 'variant-vllm',
  environments: { version: 'cr.backend.ai/vllm:0.10@x86_64' },
  environ: [{ variable: 'HF_HOME', value: '/models/cache' }],
  cluster_mode: 'single-node',
  cluster_size: 1,
  resource: {
    cpu: 8,
    mem: '64g',
    shmem: '1g',
    accelerator: 1,
    acceleratorType: 'cuda.device',
  },
  enableHealthCheck: false,
  preStartActions: [],
};

const context: RevisionSettingsContext = {
  modelFolderName: 'qwen3-8b',
  runtimeVariantName: 'vllm',
  readsVfolderConfigFiles: false,
  isDefinitionPathHidden: false,
  runtimeArgs: [
    { name: '--max-model-len', value: '16384' },
    { name: '--gpu-memory-utilization', value: '0.90' },
  ],
};

const changedOnly = (
  before: RevisionSettingsFormValues,
  after: RevisionSettingsFormValues,
  afterContext: RevisionSettingsContext = context,
) =>
  diffRevisionSettings(
    revisionSettingsOf(before, context),
    revisionSettingsOf(after, afterContext),
  ).filter((change) => change.status !== 'same');

describe('revisionSettingsDiff', () => {
  it('finds no change between equal settings written differently', () => {
    expect(
      changedOnly(values, {
        ...values,
        modelMountDestination: '',
        resource: { ...values.resource, mem: '65536m', cpu: '8' },
      }),
    ).toEqual([]);
    expect(
      changedOnly(values, values, {
        ...context,
        runtimeArgs: [
          { name: '--max-model-len', value: '16384' },
          { name: '--gpu-memory-utilization', value: '0.9' },
        ],
      }),
    ).toEqual([]);
  });

  it('places each change in the group the editor shows it in', () => {
    const changes = changedOnly(
      values,
      {
        ...values,
        environ: [{ variable: 'TZ', value: 'Asia/Seoul' }],
        enableHealthCheck: true,
        healthCheck: { path: '/health' },
      },
      {
        ...context,
        runtimeArgs: [{ name: '--max-model-len', value: '32768' }],
      },
    );
    expect(
      changes.map(({ key, group, status, before, after }) => ({
        key,
        group,
        status,
        before,
        after,
      })),
    ).toEqual([
      {
        key: 'runtimeArg:--max-model-len',
        group: 'modelAndRuntime',
        status: 'changed',
        before: '16384',
        after: '32768',
      },
      {
        key: 'runtimeArg:--gpu-memory-utilization',
        group: 'modelAndRuntime',
        status: 'removed',
        before: '0.90',
        after: null,
      },
      {
        key: 'environ:HF_HOME',
        group: 'environmentAndResources',
        status: 'removed',
        before: '/models/cache',
        after: null,
      },
      {
        key: 'environ:TZ',
        group: 'environmentAndResources',
        status: 'added',
        before: null,
        after: 'Asia/Seoul',
      },
      {
        key: 'healthCheck',
        group: 'healthCheckAndAdvanced',
        status: 'changed',
        before: 'false',
        after: 'true',
      },
      {
        key: 'healthCheckPath',
        group: 'healthCheckAndAdvanced',
        status: 'added',
        before: null,
        after: '/health',
      },
      ...[
        'healthCheckInterval',
        'healthCheckMaxRetries',
        'healthCheckMaxWaitTime',
        'healthCheckExpectedStatusCode',
        'healthCheckInitialDelay',
      ].map((key) => ({
        key,
        group: 'healthCheckAndAdvanced',
        status: 'added',
        before: null,
        after: '',
      })),
    ]);
  });

  it('reads the command fields only for a runtime that reads the folder config files', () => {
    const commandValues: RevisionSettingsFormValues = {
      ...values,
      startCommand: 'python serve.py',
      execution: 'exec',
      port: 8080,
    };
    const fields = (readsVfolderConfigFiles: boolean) =>
      revisionSettingsOf(commandValues, {
        ...context,
        readsVfolderConfigFiles,
      }).map((setting) => setting.field);

    expect(fields(true)).toEqual(
      expect.arrayContaining(['command', 'shell', 'port', 'definitionPath']),
    );
    expect(fields(true)).not.toContain('runtimeArg');
    // The editor shows them in Model and runtime, before the image.
    const modelAndRuntime = diffRevisionSettings(
      [],
      revisionSettingsOf(commandValues, {
        ...context,
        readsVfolderConfigFiles: true,
      }),
    )
      .filter((change) => change.group === 'modelAndRuntime')
      .map((change) => change.field);
    expect(modelAndRuntime.slice(-4)).toEqual([
      'command',
      'shell',
      'port',
      'image',
    ]);
    expect(fields(false)).not.toContain('command');
    expect(fields(false)).toContain('runtimeArg');
  });

  it('treats a different accelerator type as a removed and an added slot', () => {
    expect(
      changedOnly(values, {
        ...values,
        resource: {
          ...values.resource,
          accelerator: 0.5,
          acceleratorType: 'cuda.shares',
        },
      }).map(({ key, status }) => [key, status]),
    ).toEqual([
      ['accelerator:cuda.device', 'removed'],
      ['accelerator:cuda.shares', 'added'],
    ]);
  });
});
