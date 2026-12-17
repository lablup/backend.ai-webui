/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  EMPTY_MODEL_SEED,
  environWithCustomArgs,
  mergeURLFormValues,
  modelDefinitionToFormValue,
  resourceSlotsToFormValue,
  restoreBlankedEnvironValues,
  restoreBlankedPreStartArgs,
  revisionToPresetFormValues,
  splitExtraArgsFromEnviron,
  type RevisionPresetSource,
} from './presetFormValues';

const IMAGE_UUID = '11111111-2222-3333-4444-555555555555';

const revision: RevisionPresetSource = {
  revisionNumber: 3,
  imageV2: { entityId: IMAGE_UUID },
  clusterConfig: { mode: 'SINGLE_NODE', size: 1 },
  resourceConfig: {
    resourceOpts: { entries: [{ name: 'shmem', value: '1g' }] },
  },
  resourceSlots: [
    { slotName: 'cpu', quantity: '4.000000' },
    { slotName: 'mem', quantity: String(16 * 1073741824) },
    { slotName: 'cuda.shares', quantity: '0.500000' },
  ],
  modelRuntimeConfig: {
    runtimeVariantId: 'variant-uuid',
    environ: { entries: [{ name: 'HF_TOKEN', value: 'secret' }] },
  },
  modelDefinition: {
    models: [
      {
        name: 'llama',
        modelPath: '/models',
        service: {
          port: 8000,
          command: 'vllm serve /models',
          shell: '/bin/bash',
          preStartActions: [{ action: 'run', args: { a: 1 } }],
          healthCheck: {
            enable: true,
            path: '/health',
            interval: 10,
            maxRetries: 5,
            maxWaitTime: 15,
            expectedStatusCode: 200,
            initialDelay: 60,
          },
        },
      },
    ],
  },
  deployment: {
    metadata: { name: 'my llm' },
    networkAccess: { openToPublic: true },
    replicaState: { replicaCount: 2, desiredReplicaCount: 5 },
  },
};

describe('resourceSlotsToFormValue', () => {
  it('splits cpu and mem from the other slots', () => {
    expect(resourceSlotsToFormValue(revision.resourceSlots)).toEqual({
      cpu: '4',
      mem: '16g',
      resourceSlots: [{ resourceType: 'cuda.shares', quantity: '0.5' }],
    });
  });

  it('falls back to MiB for memory that is not a whole GiB', () => {
    expect(
      resourceSlotsToFormValue([
        { slotName: 'mem', quantity: String(1536 * 1048576) },
      ]).mem,
    ).toBe('1536m');
  });

  it('returns no cpu / mem for an empty list', () => {
    expect(resourceSlotsToFormValue(null)).toEqual({
      cpu: undefined,
      mem: undefined,
      resourceSlots: [],
    });
  });
});

describe('modelDefinitionToFormValue', () => {
  it('seeds a disabled definition when there is no model', () => {
    const value = modelDefinitionToFormValue([]);
    expect(value.enabled).toBe(false);
    expect(value.models).toHaveLength(1);
  });

  it('keeps the switch off for a service-only model', () => {
    expect(
      modelDefinitionToFormValue([{ service: { port: 8080 } }]).enabled,
    ).toBe(false);
  });
});

describe('revisionToPresetFormValues', () => {
  const values = revisionToPresetFormValues(revision);

  it('suggests a whitespace-free name from the deployment and revision', () => {
    expect(values.name).toBe('my-llm-rev3');
  });

  it('carries the revision configuration over', () => {
    expect(values).toMatchObject({
      runtimeVariantId: 'variant-uuid',
      imageId: IMAGE_UUID,
      clusterMode: 'SINGLE_NODE',
      clusterSize: 1,
      cpu: '4',
      mem: '16g',
      environ: [{ variable: 'HF_TOKEN', value: 'secret' }],
      resourceOpts: [{ name: 'shmem', value: '1g' }],
      openToPublic: true,
      replicaCount: 2,
    });
  });

  it('maps the model definition, including the service config', () => {
    const model = values.modelDefinition?.models?.[0];
    expect(values.modelDefinition?.enabled).toBe(true);
    expect(model).toMatchObject({
      name: 'llama',
      modelPath: '/models',
      service: {
        port: 8000,
        startCommand: 'vllm serve /models',
        execution: 'shell',
        shell: '/bin/bash',
        enableHealthCheck: true,
        healthCheck: { path: '/health', initialDelay: 60 },
        preStartActions: [{ action: 'run', args: '{"a":1}' }],
      },
    });
  });

  it('falls back to the desired replica count on older managers', () => {
    expect(
      revisionToPresetFormValues({
        deployment: { replicaState: { desiredReplicaCount: 5 } },
      }).replicaCount,
    ).toBe(5);
  });

  it('does not seed a replica count below the field minimum', () => {
    expect(
      revisionToPresetFormValues({
        deployment: { replicaState: { replicaCount: 0 } },
      }).replicaCount,
    ).toBe(undefined);
  });

  it('leaves the name empty when the deployment is not resolvable', () => {
    expect(revisionToPresetFormValues({ revisionNumber: 1 }).name).toBe(
      undefined,
    );
  });
});

describe('restoreBlankedEnvironValues', () => {
  const source = [{ variable: 'HF_TOKEN', value: 'secret' }];

  it('restores a blanked value whose variable still matches', () => {
    expect(
      restoreBlankedEnvironValues(
        [{ variable: 'HF_TOKEN', value: '' }],
        source,
      ),
    ).toEqual(source);
  });

  it('keeps edited values and unknown variables as they are', () => {
    const environ = [
      { variable: 'HF_TOKEN', value: 'changed' },
      { variable: 'OTHER', value: '' },
    ];
    expect(restoreBlankedEnvironValues(environ, source)).toEqual(environ);
  });
});

describe('mergeURLFormValues', () => {
  it('replaces a list with the one from the URL', () => {
    expect(
      mergeURLFormValues(
        {
          environ: [
            { variable: 'A', value: '1' },
            { variable: 'B', value: '2' },
          ],
        },
        { environ: [{ variable: 'B', value: '' }] },
      ).environ,
    ).toEqual([{ variable: 'B', value: '' }]);
  });

  it('keeps seeded model fields the URL copy lacks', () => {
    const merged = mergeURLFormValues(
      { modelDefinition: { enabled: false, models: [EMPTY_MODEL_SEED] } },
      { modelDefinition: { models: [{ service: { preStartActions: [] } }] } },
    );
    expect(merged.modelDefinition.models[0].service).toEqual({
      ...EMPTY_MODEL_SEED.service,
      preStartActions: [],
    });
  });

  it('replaces a list nested in the model', () => {
    const merged = mergeURLFormValues(
      {
        modelDefinition: {
          models: [
            {
              service: {
                preStartActions: [
                  { action: 'a', args: '{}' },
                  { action: 'b', args: '{}' },
                ],
              },
            },
          ],
        },
      },
      {
        modelDefinition: {
          models: [{ service: { preStartActions: [{ action: 'b' }] } }],
        },
      },
    );
    expect(merged.modelDefinition.models[0].service.preStartActions).toEqual([
      { action: 'b' },
    ]);
  });
});

describe('restoreBlankedPreStartArgs', () => {
  const source = {
    enabled: true,
    models: [
      {
        service: {
          preStartActions: [
            { action: 'run', args: '{"a":1}' },
            { action: 'copy', args: '{"b":2}' },
          ],
        },
      },
    ],
  };
  const withActions = (
    preStartActions: Array<{ action: string; args: string }>,
  ) => ({ enabled: true, models: [{ service: { preStartActions } }] });

  it('restores blanked args whose action still matches', () => {
    expect(
      restoreBlankedPreStartArgs(
        withActions([
          { action: 'run', args: '' },
          { action: 'copy', args: '' },
        ]),
        source,
      ),
    ).toEqual(source);
  });

  it('keeps edited args and actions that no longer match', () => {
    const edited = withActions([
      { action: 'run', args: '{"a":9}' },
      { action: 'other', args: '' },
    ]);
    expect(restoreBlankedPreStartArgs(edited, source)).toEqual(edited);
  });

  it('leaves the definition alone when the source has no actions', () => {
    const definition = withActions([{ action: 'run', args: '' }]);
    expect(
      restoreBlankedPreStartArgs(definition, { enabled: false, models: [{}] }),
    ).toBe(definition);
  });
});

describe('splitExtraArgsFromEnviron', () => {
  const environ = [
    { variable: 'HF_HOME', value: '/models/hf' },
    { variable: 'VLLM_EXTRA_ARGS', value: '--enforce-eager' },
  ];

  it('takes the extra-args variable out of the env list', () => {
    expect(splitExtraArgsFromEnviron(environ, 'VLLM_EXTRA_ARGS')).toEqual({
      extraArgs: '--enforce-eager',
      environ: [{ variable: 'HF_HOME', value: '/models/hf' }],
    });
  });

  it('leaves the list alone for a runtime without an extra-args variable', () => {
    expect(splitExtraArgsFromEnviron(environ, undefined)).toEqual({
      extraArgs: undefined,
      environ,
    });
  });
});

describe('environWithCustomArgs', () => {
  const args = [
    { name: '--enforce-eager', value: '' },
    { name: '--new-custom', value: 'abc 123' },
  ];

  it('adds the extra-args variable after the other variables', () => {
    expect(
      environWithCustomArgs(
        [{ variable: 'HF_HOME', value: '/models/hf' }],
        'VLLM_EXTRA_ARGS',
        args,
      ),
    ).toEqual([
      { variable: 'HF_HOME', value: '/models/hf' },
      {
        variable: 'VLLM_EXTRA_ARGS',
        value: "--enforce-eager --new-custom 'abc 123'",
      },
    ]);
  });

  it('appends to an extra-args variable written by hand', () => {
    expect(
      environWithCustomArgs(
        [{ variable: 'VLLM_EXTRA_ARGS', value: '--seed 1' }],
        'VLLM_EXTRA_ARGS',
        args,
      ),
    ).toEqual([
      {
        variable: 'VLLM_EXTRA_ARGS',
        value: "--seed 1 --enforce-eager --new-custom 'abc 123'",
      },
    ]);
  });

  it('returns the list unchanged without custom arguments or a variable', () => {
    const environ = [{ variable: 'HF_HOME', value: '/models/hf' }];
    expect(environWithCustomArgs(environ, 'VLLM_EXTRA_ARGS', [])).toBe(environ);
    expect(environWithCustomArgs(environ, undefined, args)).toBe(environ);
    expect(environWithCustomArgs(undefined, 'VLLM_EXTRA_ARGS', [])).toEqual([]);
  });
});
