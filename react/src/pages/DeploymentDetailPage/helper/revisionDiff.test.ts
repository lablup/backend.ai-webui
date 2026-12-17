/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  diffRevisions,
  flattenJson,
  type RevisionDiffInput,
} from './revisionDiff';

const presets = [
  { entityId: 'p1', name: 'dtype', displayName: 'DType', key: '--dtype' },
  { entityId: 'p2', name: 'api', displayName: 'API Key', key: 'API_KEY' },
];

const base: RevisionDiffInput = {
  clusterMode: 'SINGLE_NODE',
  clusterSize: 1,
  resourceSlots: [
    { slotName: 'cpu', quantity: '4' },
    { slotName: 'mem', quantity: '8589934592' },
  ],
  resourceOpts: { shmem: '64m' },
  runtimeVariant: { name: 'vllm', presets: { items: presets } },
  environ: { HF_TOKEN: 'secret-a', LOG_LEVEL: 'info' },
  presetValues: [
    { runtimeVariantPresetId: 'p1', key: '--dtype', value: 'bf16' },
  ],
  modelMountConfig: {
    vfolderId: 'f1',
    mountDestination: '/models',
    definitionPath: 'model-definition.yaml',
    vfolder: { name: 'llama' },
  },
  mounts: [
    { vfolderId: 'x1', mountDestination: '/data', mountPermission: 'RO' },
  ],
  image: { name: 'cr/vllm:0.9', architecture: 'x86_64' },
  modelDefinition: {
    models: [
      {
        name: 'llama',
        model_path: '/models',
        service: { start_command: 'vllm serve', port: 8000 },
      },
    ],
  },
};

const rowOf = (rows: ReturnType<typeof diffRevisions>, key: string) =>
  rows.find((row) => row.key === key);

describe('diffRevisions', () => {
  it('marks every row as same when both revisions are identical', () => {
    const rows = diffRevisions(base, structuredClone(base));
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.status === 'same')).toBe(true);
  });

  it('reports a changed scalar with both values', () => {
    const rows = diffRevisions(base, {
      ...base,
      image: { name: 'cr/vllm:0.10', architecture: 'x86_64' },
    });
    expect(rowOf(rows, 'image:image')).toMatchObject({
      status: 'changed',
      left: 'cr/vllm:0.9@x86_64',
      right: 'cr/vllm:0.10@x86_64',
    });
  });

  it('compares environment variables per key and marks them secret', () => {
    const rows = diffRevisions(base, {
      ...base,
      environ: { HF_TOKEN: 'secret-b', NEW_VAR: '1' },
    });
    expect(rowOf(rows, 'environ:environ:HF_TOKEN')).toMatchObject({
      status: 'changed',
      isSecret: true,
    });
    expect(rowOf(rows, 'environ:environ:LOG_LEVEL')).toMatchObject({
      status: 'removed',
      left: 'info',
      right: null,
    });
    expect(rowOf(rows, 'environ:environ:NEW_VAR')).toMatchObject({
      status: 'added',
      left: null,
      right: '1',
    });
  });

  it('compares resource options per key', () => {
    const rows = diffRevisions(base, {
      ...base,
      resourceOpts: { shmem: '128m' },
    });
    expect(rowOf(rows, 'resources:resourceOpt:shmem')).toMatchObject({
      status: 'changed',
      left: '64m',
      right: '128m',
    });
  });

  it('keys extra mounts by folder and reports additions and removals', () => {
    const rows = diffRevisions(base, {
      ...base,
      mounts: [
        { vfolderId: 'x2', mountDestination: '/ckpt', mountPermission: 'RW' },
      ],
    });
    expect(rowOf(rows, 'mounts:extraMount:x1')).toMatchObject({
      status: 'removed',
      name: 'x1',
      left: '/data (RO)',
    });
    expect(rowOf(rows, 'mounts:extraMount:x2')).toMatchObject({
      status: 'added',
      name: 'x2',
      right: '/ckpt (RW)',
    });
  });

  it('labels preset values with the preset display name', () => {
    const rows = diffRevisions(base, {
      ...base,
      presetValues: [
        { runtimeVariantPresetId: 'p1', key: '--dtype', value: 'fp16' },
      ],
    });
    expect(rowOf(rows, 'runtime:presetValue:p1')).toMatchObject({
      status: 'changed',
      name: 'DType',
    });
  });

  it('labels a preset value with its key when the preset is not listed', () => {
    const rows = diffRevisions(base, {
      ...base,
      presetValues: [
        { runtimeVariantPresetId: 'gone', key: '--gone', value: '1' },
      ],
    });
    expect(rowOf(rows, 'runtime:presetValue:gone')).toMatchObject({
      status: 'added',
      name: '--gone',
    });
  });

  it('tells an empty environment variable apart from a missing one', () => {
    const rows = diffRevisions(base, {
      ...base,
      environ: { HF_TOKEN: 'secret-a', LOG_LEVEL: 'info', EMPTY: '' },
    });
    expect(rowOf(rows, 'environ:environ:EMPTY')).toMatchObject({
      status: 'added',
      left: null,
      right: '',
    });
  });

  it('compares the resource group and every model service setting', () => {
    const rows = diffRevisions(
      { ...base, resourceGroup: { name: 'gpu-a' } },
      {
        ...base,
        resourceGroup: { name: 'gpu-b' },
        modelDefinition: {
          models: [
            {
              name: 'llama',
              model_path: '/models',
              service: {
                start_command: ['vllm', 'serve', '--port', '8000'],
                shell: '/bin/bash',
                port: 8000,
                health_check: { enable: true, path: '/health' },
                pre_start_actions: [{ action: 'run', args: { cmd: 'ls' } }],
              },
            },
          ],
        },
      },
    );
    expect(rowOf(rows, 'resources:resourceGroup')).toMatchObject({
      status: 'changed',
      left: 'gpu-a',
      right: 'gpu-b',
    });
    expect(rowOf(rows, 'modelDefinition:command:0')).toMatchObject({
      status: 'changed',
      right: 'vllm serve --port 8000',
    });
    for (const field of ['shell', 'preStartActions']) {
      expect(rowOf(rows, `modelDefinition:${field}:0`)?.status).toBe('added');
    }
    expect(
      rows
        .filter((row) => row.field === 'healthCheck')
        .map((row) => [row.path, row.right, row.status]),
    ).toEqual([
      ['enable', 'true', 'added'],
      ['path', '/health', 'added'],
    ]);
  });

  it('pairs a renamed model by position, so only real edits show', () => {
    // The add-revision modal renamed the model, and the new revision changed
    // only the health check delay.
    const service = {
      start_command: 'python3 /models/mock_openai_server.py',
      shell: '/bin/bash',
      port: 8000,
      pre_start_actions: [],
    };
    const rows = diffRevisions(
      {
        ...base,
        modelDefinition: {
          models: [
            {
              name: 'mock-chat',
              model_path: '/models',
              service: {
                ...service,
                health_check: {
                  enable: true,
                  path: '/health',
                  initial_delay: 5,
                },
              },
            },
          ],
        },
      },
      {
        ...base,
        modelDefinition: {
          models: [
            {
              name: 'model',
              model_path: '/models',
              service: {
                ...service,
                health_check: {
                  enable: true,
                  path: '/health',
                  initial_delay: 4,
                },
              },
            },
          ],
        },
      },
    );
    const changed = rows.filter(
      (row) => row.group === 'modelDefinition' && row.status !== 'same',
    );
    expect(changed.map((row) => [row.field, row.status])).toEqual([
      ['modelName', 'changed'],
      ['healthCheck', 'changed'],
    ]);
    expect(changed[1]).toMatchObject({
      path: 'initialDelay',
      left: '5',
      right: '4',
    });
  });

  it('masks runtime settings named like a credential, and only those', () => {
    const rows = diffRevisions(base, {
      ...base,
      presetValues: [
        { runtimeVariantPresetId: 'p2', key: 'API_KEY', value: 'sk-1' },
        { runtimeVariantPresetId: 'p1', key: '--dtype', value: 'fp16' },
      ],
    });
    expect(rowOf(rows, 'runtime:presetValue:p2')?.isSecret).toBe(true);
    expect(rowOf(rows, 'runtime:presetValue:p1')).toBeDefined();
    expect(rowOf(rows, 'runtime:presetValue:p1')?.isSecret).toBeUndefined();
  });

  it('treats a missing revision side as all added', () => {
    const rows = diffRevisions(null, base);
    expect(rowOf(rows, 'image:image')?.status).toBe('added');
    expect(rows.some((row) => row.status === 'removed')).toBe(false);
  });
});

describe('flattenJson', () => {
  it('flattens nested objects and arrays into key paths', () => {
    expect(
      Object.fromEntries(flattenJson({ a: { b: [1, { c: 'x' }] }, d: {} })),
    ).toEqual({ 'a.b[0]': '1', 'a.b[1].c': 'x', d: '{}' });
  });

  it('parses a JSON string and ignores an empty value', () => {
    expect(Object.fromEntries(flattenJson('{"a":1}'))).toEqual({ a: '1' });
    expect(flattenJson(null).size).toBe(0);
    expect(flattenJson(undefined).size).toBe(0);
  });
});
