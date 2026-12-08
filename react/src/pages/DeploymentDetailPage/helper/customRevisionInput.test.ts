/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FormValues } from '../components/DeploymentAddRevisionModal';
import {
  customFormToDiffInput,
  definitionPathToSubmit,
  withSettingsTheFormDrops,
  type CustomRevisionDiffContext,
} from './customRevisionInput';
import { diffRevisions } from './revisionDiff';
import { toGlobalId } from 'backend.ai-ui';
import { describe, expect, it } from 'vitest';

const context: CustomRevisionDiffContext = {
  readsVfolderConfigFiles: true,
  supportsCommandShell: true,
  hideModelDefinitionPath: false,
  image: 'cr.example.com/ai/vllm:0.9@x86_64',
  resourceGroupName: 'default',
  runtimeVariantName: 'custom',
  modelFolderName: 'llama',
  environ: [{ name: 'HF_HOME', value: '/models/.cache' }],
  presetValues: [],
  presetLabels: {},
};

const values: Partial<FormValues> = {
  cluster_mode: 'single-node',
  cluster_size: 1,
  resource: { cpu: 4, mem: '16g', shmem: '1g' } as FormValues['resource'],
  modelFolderId: toGlobalId(
    'VirtualFolderNode',
    'b0f1c2d3-0000-4000-8000-000000000001',
  ),
  modelMountDestination: '/models',
  startCommand: 'vllm serve /models',
  execution: 'shell',
  shell: '/bin/bash',
  port: 8000,
  enableHealthCheck: true,
  healthCheck: { path: '/health' },
  environ: [],
};

const changedRows = (next: Partial<FormValues>) =>
  diffRevisions(
    customFormToDiffInput(values, context),
    customFormToDiffInput(next, context),
  ).filter((row) => row.status !== 'same');

describe('customFormToDiffInput', () => {
  it('reports no change for the same values', () => {
    expect(changedRows(values)).toEqual([]);
  });

  it('reports only the edited values', () => {
    const rows = changedRows({
      ...values,
      port: 9000,
      resource: { ...values.resource, mem: '32g' } as FormValues['resource'],
    });
    expect(rows.map((row) => [row.field, row.left, row.right])).toEqual([
      ['resourceSlot', String(16 * 1024 ** 3), String(32 * 1024 ** 3)],
      ['port', '8000', '9000'],
    ]);
  });

  it('reads memory in any unit as the same amount', () => {
    expect(
      changedRows({
        ...values,
        resource: {
          ...values.resource,
          mem: '16384m',
        } as FormValues['resource'],
      }),
    ).toEqual([]);
  });
});

describe('definitionPathToSubmit', () => {
  it('sends a path only for a variant that reads the folder config files', () => {
    const options = { readsVfolderConfigFiles: true, isHidden: false };
    expect(definitionPathToSubmit(' a.yaml ', options)).toBe('a.yaml');
    expect(
      definitionPathToSubmit('a.yaml', {
        ...options,
        readsVfolderConfigFiles: false,
      }),
    ).toBeNull();
  });
});

describe('withSettingsTheFormDrops', () => {
  it('lists what the form cannot carry over as removed', () => {
    const baseline = customFormToDiffInput(values, context);
    const revision = {
      resourceSlots: [
        { slotName: 'cpu', quantity: '4' },
        { slotName: 'cuda.shares', quantity: '1' },
        { slotName: 'cuda.device', quantity: '1' },
      ],
      resourceConfig: {
        resourceOpts: {
          entries: [
            { name: 'shmem', value: '1g' },
            { name: 'ulimit', value: '1024' },
          ],
        },
      },
      modelDefinition: {
        models: [{ name: 'model' }, { name: 'second', modelPath: '/b' }],
      },
    };
    const rows = diffRevisions(
      withSettingsTheFormDrops(baseline, revision),
      customFormToDiffInput(values, context),
    ).filter((row) => row.status !== 'same');
    expect(rows.every((row) => row.status === 'removed')).toBe(true);
    expect(rows.map((row) => row.name)).toEqual(
      expect.arrayContaining(['cuda.device', 'ulimit', 'second']),
    );
  });
});

describe('diffRevisions model folder', () => {
  it('tells two folders with the same name apart', () => {
    const [row] = diffRevisions(
      { modelMountConfig: { vfolderId: 'a', vfolder: { name: 'llama' } } },
      { modelMountConfig: { vfolderId: 'b', vfolder: { name: 'llama' } } },
    ).filter((r) => r.field === 'modelFolder');
    expect(row.status).toBe('changed');
    expect([row.left, row.right]).toEqual(['llama (a)', 'llama (b)']);
  });
});

describe('customFormToDiffInput definition path', () => {
  it('reads no path as model-definition.yaml for a config-reading variant', () => {
    expect(
      changedRows({ ...values, definitionPath: 'model-definition.yaml' }),
    ).toEqual([]);
  });
});
