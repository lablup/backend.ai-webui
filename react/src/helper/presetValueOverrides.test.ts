/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RuntimeVariantPresetDef } from '../hooks/useRuntimeParameterSchema';
import {
  buildPresetOverrideDraft,
  effectiveStartCommand,
  parseSizeInBytes,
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

  it('keeps a variable added by hand ahead of the custom arguments', () => {
    expect(
      buildPresetOverrideDraft({
        base: { ...BASE, environ: {}, presetValues: [] },
        editingRows: ['environ', 'runtimeParams'],
        values: {
          addedEnviron: [{ variable: 'VLLM_EXTRA_ARGS', value: '--a 1' }],
          runtimeCustomParams: { c0: '2' },
        },
        params: PARAMS,
        touchedKeys: new Set(),
        customRows: [{ id: 'c0', name: '--seed' }],
      }).overrides,
    ).toEqual({ environ: { VLLM_EXTRA_ARGS: '--a 1 --seed 2' } });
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

describe('parseSizeInBytes', () => {
  it.each([
    ['64m', 67108864],
    ['64MB', 67108864],
    ['1gb', 1073741824],
    ['1GiB', 1073741824],
    [' 1.5 g ', 1610612736],
    ['1024', 1024],
  ])('reads %s', (text, bytes) => {
    expect(parseSizeInBytes(text)).toBe(bytes);
  });

  it.each(['', 'lots', '1x', '0', '-1g'])('does not read "%s"', (text) => {
    expect(parseSizeInBytes(text)).toBeUndefined();
  });
});

describe('effectiveStartCommand', () => {
  it('quotes the parts of a command given as a list', () => {
    expect(
      effectiveStartCommand(
        null,
        {
          models: [{ service: { start_command: ['sh', '-c', 'serve --a 1'] } }],
        },
        null,
      ),
    ).toBe("sh -c 'serve --a 1'");
  });

  it('keeps a variable in a command from an outer shell', () => {
    expect(
      effectiveStartCommand(
        null,
        {
          models: [
            {
              service: {
                start_command: ['sh', '-c', 'for i in 1 2; do echo $i; done'],
              },
            },
          ],
        },
        null,
      ),
    ).toBe("sh -c 'for i in 1 2; do echo $i; done'");
  });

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
