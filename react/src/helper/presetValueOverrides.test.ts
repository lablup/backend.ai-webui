/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';
import {
  buildPresetOverrideDraft,
  effectiveStartCommand,
  type PresetBase,
  type PresetOverrideValues,
} from './presetValueOverrides';

const BASE: PresetBase = {
  imageId: '11111111-1111-1111-1111-111111111111',
  imageFullName: 'cr.example/vllm:1@x86_64',
  clusterMode: 'SINGLE_NODE',
  clusterSize: 1,
  slots: [{ slotName: 'mem', quantity: '8589934592' }],
  slotText: { mem: '8g' },
  shmemText: '64m',
  environ: { VLLM_EXTRA_ARGS: '--seed 1', A: '1' },
  presetValues: [{ runtimeVariantPresetId: 'p-len', value: '4096' }],
  runtimeVariantName: 'vllm',
  startCommand: 'serve',
};

const PARAMS = [
  { entityId: 'p-len', key: '--max-model-len', valueType: 'INT' },
  { entityId: 'p-dtype', key: '--dtype', valueType: 'STR' },
] as unknown as RuntimeVariantPresetDef[];

const draft = (
  editingRows: Parameters<typeof buildPresetOverrideDraft>[0]['editingRows'],
  values: PresetOverrideValues,
  touchedKeys: string[] = [],
  customRows: Array<{ id: string; name: string }> = [],
) =>
  buildPresetOverrideDraft({
    base: BASE,
    editingRows,
    values,
    params: PARAMS,
    touchedKeys: new Set(touchedKeys),
    customRows,
  });

describe('buildPresetOverrideDraft', () => {
  it('treats the same size in another unit as unchanged', () => {
    expect(
      draft(['resources', 'shmem'], {
        slots: { mem: '8192m' },
        shmem: '64m',
      }).overrides,
    ).toEqual({});
  });

  // The server refuses a size that is not a whole number of bytes.
  it.each([
    ['0.06g', '64424509'],
    ['0.3g', '322122547'],
    ['1.5g', '1610612736'],
  ])('sends a shared memory of %s as %s bytes', (shmem, bytes) => {
    expect(draft(['shmem'], { shmem }).overrides).toEqual({
      resourceOpts: { shmem: bytes },
    });
  });

  it('sends only the runtime parameter that differs from the preset', () => {
    expect(
      draft(
        ['runtimeParams'],
        {
          runtimeParams: { '--max-model-len': 4096, '--dtype': 'bfloat16' },
          runtimeCustomParams: { c0: '1' },
        },
        ['--max-model-len', '--dtype'],
        [{ id: 'c0', name: '--seed' }],
      ).overrides,
    ).toEqual({
      presetValues: [{ runtimeVariantPresetId: 'p-dtype', value: 'bfloat16' }],
    });
  });

  it('writes the extra arguments variable when a custom argument changes', () => {
    expect(
      draft(
        ['runtimeParams'],
        { runtimeCustomParams: { c0: '2' } },
        [],
        [{ id: 'c0', name: '--seed' }],
      ).overrides,
    ).toEqual({ environ: { VLLM_EXTRA_ARGS: '--seed 2' } });
  });

  it('sends a picked image only when it is another one', () => {
    expect(
      draft(['image'], {
        environments: { image: { id: BASE.imageId } },
      }).overrides,
    ).toEqual({});
    expect(
      draft(['image'], {
        environments: {
          image: { id: '22222222-2222-2222-2222-222222222222' },
        },
      }).overrides,
    ).toEqual({ imageId: '22222222-2222-2222-2222-222222222222' });
  });
});

describe('effectiveStartCommand', () => {
  const definition = (command: string) => ({
    models: [{ service: { start_command: command } }],
  });

  it("takes the preset's definition, then the variant's, then the preset's startup command", () => {
    expect(effectiveStartCommand('c', definition('a'), definition('b'))).toBe(
      'a',
    );
    expect(effectiveStartCommand('c', null, definition('b'))).toBe('b');
    expect(effectiveStartCommand('c', null, null)).toBe('c');
  });
});
