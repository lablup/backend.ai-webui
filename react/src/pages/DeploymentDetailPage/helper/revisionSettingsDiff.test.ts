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
    { name: '--gpu-memory-utilization', value: '0.90', valueType: 'FLOAT' },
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
          {
            name: '--gpu-memory-utilization',
            value: '0.9',
            valueType: 'FLOAT',
          },
        ],
      }),
    ).toEqual([]);
  });

  it('reads a stored `1` of a boolean argument as the `true` the form sends', () => {
    const withArg = (value: string) =>
      revisionSettingsOf(values, {
        ...context,
        runtimeArgs: [
          ...context.runtimeArgs,
          { name: '--trust-remote-code', value, valueType: 'BOOL' },
        ],
      });
    expect(
      diffRevisionSettings(withArg('1'), withArg('true')).filter(
        (change) => change.status !== 'same',
      ),
    ).toEqual([]);
    expect(
      diffRevisionSettings(withArg('1'), withArg('false')).filter(
        (change) => change.status !== 'same',
      ),
    ).toHaveLength(1);
  });

  it('pairs a repeated flag by position, so editing one of them is a change', () => {
    const before = revisionSettingsOf(values, {
      ...context,
      runtimeArgs: [
        ...context.runtimeArgs,
        { name: '--middleware', value: 'a' },
        { name: '--middleware', value: 'b' },
      ],
    });
    const after = revisionSettingsOf(values, {
      ...context,
      runtimeArgs: [
        ...context.runtimeArgs,
        { name: '--middleware', value: 'c' },
        { name: '--middleware', value: 'b' },
      ],
    });
    const edited = diffRevisionSettings(before, after).filter(
      (change) => change.status !== 'same',
    );
    expect(
      edited.map(({ name, before, after }) => ({ name, before, after })),
    ).toEqual([{ name: '--middleware', before: 'a', after: 'c' }]);
    const keys = diffRevisionSettings(before, after).map(({ key }) => key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('compares an argument without a numeric type as text', () => {
    const withArg = (value: string): RevisionSettingsContext => ({
      ...context,
      runtimeArgs: [...context.runtimeArgs, { name: '--revision', value }],
    });
    const edited = diffRevisionSettings(
      revisionSettingsOf(values, withArg('1.10')),
      revisionSettingsOf(values, withArg('1.1')),
    ).filter((change) => change.status !== 'same');
    expect(
      edited.map(({ name, before, after }) => ({ name, before, after })),
    ).toEqual([{ name: '--revision', before: '1.10', after: '1.1' }]);
  });

  it('masks an environment variable only when its name looks like a credential', () => {
    const settings = revisionSettingsOf(
      {
        ...values,
        environ: [
          { variable: 'TZ', value: 'Asia/Seoul' },
          { variable: 'HF_TOKEN', value: 'hf_abc' },
        ],
      },
      context,
    );
    const secretOf = (key: string) =>
      settings.find((setting) => setting.key === key)?.isSecret;
    expect(secretOf('environ:TZ')).toBe(false);
    expect(secretOf('environ:HF_TOKEN')).toBe(true);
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
    ]);
  });

  it('lists no blank setting as a change, since it shows as a missing one does', () => {
    // The submit leaves blank health-check fields to the manager's defaults.
    expect(
      changedOnly(values, { ...values, enableHealthCheck: true }).map(
        ({ key, status }) => [key, status],
      ),
    ).toEqual([['healthCheck', 'changed']]);
    // A runtime that reads the folder config files, with nothing typed yet.
    expect(
      changedOnly(values, values, {
        ...context,
        readsVfolderConfigFiles: true,
        runtimeArgs: [],
      }).map(({ key, status }) => [key, status]),
    ).toEqual([
      ['runtimeArg:--max-model-len', 'removed'],
      ['runtimeArg:--gpu-memory-utilization', 'removed'],
    ]);
  });

  it('still lists a variable or a flag added without a value', () => {
    expect(
      changedOnly(
        values,
        {
          ...values,
          environ: [
            ...(values.environ ?? []),
            { variable: 'DEBUG', value: '' },
          ],
        },
        {
          ...context,
          runtimeArgs: [
            ...context.runtimeArgs,
            { name: '--enforce-eager', value: '' },
          ],
        },
      ).map(({ key, status }) => [key, status]),
    ).toEqual([
      ['runtimeArg:--enforce-eager', 'added'],
      ['environ:DEBUG', 'added'],
    ]);
  });

  it('shows the shell and port the submit sends with a command', () => {
    const commandContext = { ...context, readsVfolderConfigFiles: true };
    const commandValues: RevisionSettingsFormValues = {
      ...values,
      startCommand: 'python serve.py',
      execution: 'shell',
      shell: '/bin/bash',
      port: 8000,
    };
    const valueOf = (
      formValues: RevisionSettingsFormValues,
      field: string,
    ): string | undefined =>
      revisionSettingsOf(formValues, commandContext).find(
        (setting) => setting.field === field,
      )?.value;

    // A cleared Port is sent as 8000, so the review shows 8000.
    expect(valueOf({ ...commandValues, port: undefined }, 'port')).toBe('8000');
    expect(
      diffRevisionSettings(
        revisionSettingsOf(commandValues, commandContext),
        revisionSettingsOf(
          { ...commandValues, port: undefined },
          commandContext,
        ),
      ).filter((change) => change.status !== 'same'),
    ).toEqual([]);
    // Without a command or a port no service config is sent: no shell, no port.
    const withoutCommand = {
      ...commandValues,
      startCommand: '',
      port: undefined,
    };
    expect(valueOf(withoutCommand, 'shell')).toBe('');
    expect(valueOf(withoutCommand, 'port')).toBe('');
    expect(
      diffRevisionSettings(
        revisionSettingsOf(commandValues, commandContext),
        revisionSettingsOf(withoutCommand, commandContext),
      )
        .filter((change) => change.status !== 'same')
        .map(({ key, before, after }) => [key, before, after]),
    ).toEqual([
      ['command', 'python serve.py', ''],
      ['shell', '/bin/bash', ''],
      ['port', '8000', ''],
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
