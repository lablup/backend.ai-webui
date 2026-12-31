/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toResourceSlotQuantityInput } from '../../../helper/resourceSlotFormValues';
import {
  EMPTY_MODEL_SEED,
  mergeURLFormValues,
  modelDefinitionToFormValue,
  resourceSlotsToFormValue,
  restoreBlankedEnvironValues,
  restoreBlankedPreStartArgs,
  revisionToPresetFormValues,
  type ModelRevisionPresetSource,
  type RevisionPresetSource,
} from './presetFormValues';

const IMAGE_UUID = '11111111-2222-3333-4444-555555555555';

const slots = {
  'cuda.mem': { display_unit: 'GiB', number_format: { binary: true } },
  'cuda.shares': { display_unit: 'fGPU', number_format: { binary: false } },
};

const revision: RevisionPresetSource = {
  revisionNumber: 3,
  imageId: IMAGE_UUID,
  clusterMode: 'SINGLE_NODE',
  clusterSize: 1,
  resourceOpts: { shmem: '1g' },
  resourceSlots: [
    { slotName: 'cpu', quantity: '4.000000' },
    { slotName: 'mem', quantity: String(16 * 1073741824) },
    { slotName: 'cuda.shares', quantity: '0.500000' },
  ],
  // What the server added for the source deployment.
  environ: { HF_TOKEN: 'secret', BACKEND_MODEL_PATH: '/models' },
  deployment: {
    name: 'my llm',
    managedBy: 'MODEL_DEPLOYMENT',
    replicaCount: 2,
    ingressFrontends: {
      items: [
        { targetPort: 8000, ingressGatewayGroupId: 'a', state: 'APPLIED' },
        { targetPort: null, ingressGatewayGroupId: 'b', state: 'PENDING' },
        { targetPort: 9000, ingressGatewayGroupId: 'c', state: 'RELEASING' },
      ],
    },
  },
};

const modelRevision: ModelRevisionPresetSource = {
  runtimeVariantId: 'variant-uuid',
  environ: { HF_TOKEN: 'secret' },
  modelDefinitionOverride: {
    models: [
      {
        name: 'llama',
        model_path: '/models',
        service: {
          port: 8000,
          start_command: 'vllm serve /models',
          shell: '/bin/bash',
          pre_start_actions: [{ action: 'run', args: { a: 1 } }],
          health_check: {
            enable: true,
            path: '/health',
            interval: 10,
            max_retries: 5,
            max_wait_time: 15,
            expected_status_code: 200,
            initial_delay: 60,
          },
        },
      },
    ],
  },
};

describe('resourceSlotsToFormValue', () => {
  it('splits cpu and mem from the other slots', () => {
    expect(resourceSlotsToFormValue(revision.resourceSlots, slots)).toEqual({
      cpu: '4',
      mem: '16g',
      resourceSlots: [{ resourceType: 'cuda.shares', quantity: '0.5' }],
    });
  });

  it.each([
    ['1610612736', '1.5g'],
    ['100000000', '95.367431640625m'],
  ])('keeps every byte of %s bytes of memory', (quantity, mem) => {
    expect(
      resourceSlotsToFormValue([{ slotName: 'mem', quantity }], slots).mem,
    ).toBe(mem);
  });

  it('shows GPU memory in GiB', () => {
    expect(
      resourceSlotsToFormValue(
        [{ slotName: 'cuda.mem', quantity: '17179869184' }],
        slots,
      ).resourceSlots,
    ).toEqual([{ resourceType: 'cuda.mem', quantity: '16' }]);
  });

  it('returns no cpu / mem for an empty list', () => {
    expect(resourceSlotsToFormValue(null, slots)).toEqual({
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
      modelDefinitionToFormValue([
        { service: { port: 8080, preStartActions: [] } },
      ]).enabled,
    ).toBe(false);
  });
});

describe('revisionToPresetFormValues', () => {
  const values = revisionToPresetFormValues(revision, slots, modelRevision);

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
      ingressFrontends: [
        { targetPort: 8000, ingressGatewayGroupId: 'a' },
        { targetPort: null, ingressGatewayGroupId: 'b' },
      ],
      replicaCount: 2,
    });
  });

  it.each([null, { items: [] }])(
    'leaves the groups not specified when the addresses are %o',
    (ingressFrontends) => {
      expect(
        revisionToPresetFormValues({ deployment: { ingressFrontends } }, slots)
          .ingressFrontends,
      ).toBeUndefined();
    },
  );

  it('gives back the bytes of the revision when saved', () => {
    const stored = [
      { slotName: 'mem', quantity: '100000000' },
      { slotName: 'cuda.mem', quantity: '100000001' },
    ];
    const { mem, resourceSlots } = revisionToPresetFormValues(
      { resourceSlots: stored },
      slots,
    );

    expect([
      toResourceSlotQuantityInput('mem', mem, slots),
      toResourceSlotQuantityInput(
        'cuda.mem',
        resourceSlots?.[0]?.quantity,
        slots,
      ),
    ]).toEqual(stored);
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

  it('fills no model value without a model revision', () => {
    const withoutModel = revisionToPresetFormValues(revision, slots);

    expect(withoutModel.runtimeVariantId).toBeUndefined();
    expect(withoutModel.modelDefinition?.enabled).toBe(false);
    // The deployment revision's also holds what the server added.
    expect(withoutModel.environ).toEqual([]);
  });

  it('does not seed a replica count below the field minimum', () => {
    expect(
      revisionToPresetFormValues({ deployment: { replicaCount: 0 } }, slots)
        .replicaCount,
    ).toBe(undefined);
  });

  it('leaves the name empty when the deployment is not resolvable', () => {
    expect(revisionToPresetFormValues({ revisionNumber: 1 }, slots).name).toBe(
      undefined,
    );
  });
});

describe('revisionToPresetFormValues of a general deployment', () => {
  it('takes the environ of the revision', () => {
    const { environ } = revisionToPresetFormValues(
      {
        environ: { BACKEND_MODEL_PATH: '/models' },
        deployment: { managedBy: null },
      },
      slots,
    );
    expect(environ).toEqual([
      { variable: 'BACKEND_MODEL_PATH', value: '/models' },
    ]);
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
