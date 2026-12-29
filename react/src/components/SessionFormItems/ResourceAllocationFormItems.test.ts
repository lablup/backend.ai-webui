/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { AUTOMATIC_DEFAULT_SHMEM } from '../../helper/resourceAllocationDefaults';
import {
  MergedResourceLimits,
  ResourcePreset,
} from '../../hooks/useResourceLimitAndRemaining';
import { Image } from '../ImageEnvironmentSelectFormItems';
import { getUnavailableSlotNames } from '../ResourcePresetSelect';
import {
  getAllocatablePresetIds,
  getAutomaticShmem,
  getUnifiedSlotNameFromTag,
  isUnifiedAcceleratorSlot,
  pickChangedResourceValues,
} from './ResourceAllocationFormItems';

describe('isUnifiedAcceleratorSlot', () => {
  it('returns true for slot names ending with .unified', () => {
    expect(isUnifiedAcceleratorSlot('cuda.unified')).toBe(true);
    expect(isUnifiedAcceleratorSlot('rocm.unified')).toBe(true);
  });

  it('returns false for discrete accelerator slot names', () => {
    expect(isUnifiedAcceleratorSlot('cuda.shares')).toBe(false);
    expect(isUnifiedAcceleratorSlot('cuda.device')).toBe(false);
    expect(isUnifiedAcceleratorSlot('cuda.mem')).toBe(false);
    expect(isUnifiedAcceleratorSlot('rocm.device')).toBe(false);
  });

  it('returns false for nullish or empty input', () => {
    expect(isUnifiedAcceleratorSlot(undefined)).toBe(false);
    expect(isUnifiedAcceleratorSlot(null)).toBe(false);
    expect(isUnifiedAcceleratorSlot('')).toBe(false);
  });
});

describe('getUnifiedSlotNameFromTag', () => {
  it('extracts the slot name from a single unified-slot marker', () => {
    expect(getUnifiedSlotNameFromTag('unified-slot:cuda.unified')).toBe(
      'cuda.unified',
    );
    expect(getUnifiedSlotNameFromTag('unified-slot:rocm.unified')).toBe(
      'rocm.unified',
    );
  });

  it('finds the marker among comma- or whitespace-separated tags', () => {
    expect(getUnifiedSlotNameFromTag('foo,unified-slot:cuda.unified')).toBe(
      'cuda.unified',
    );
    expect(getUnifiedSlotNameFromTag('foo unified-slot:rocm.unified bar')).toBe(
      'rocm.unified',
    );
    expect(
      getUnifiedSlotNameFromTag('foo, unified-slot:cuda.unified , bar'),
    ).toBe('cuda.unified');
  });

  it('returns undefined when no unified-slot marker is present', () => {
    expect(getUnifiedSlotNameFromTag('foo,bar')).toBeUndefined();
    expect(getUnifiedSlotNameFromTag('some-other-tag')).toBeUndefined();
  });

  it('returns undefined when the marked slot is not a unified slot', () => {
    expect(
      getUnifiedSlotNameFromTag('unified-slot:cuda.shares'),
    ).toBeUndefined();
    expect(
      getUnifiedSlotNameFromTag('unified-slot:cuda.device'),
    ).toBeUndefined();
  });

  it('returns undefined for an empty slot value or nullish input', () => {
    expect(getUnifiedSlotNameFromTag('unified-slot:')).toBeUndefined();
    expect(getUnifiedSlotNameFromTag('')).toBeUndefined();
    expect(getUnifiedSlotNameFromTag(undefined)).toBeUndefined();
    expect(getUnifiedSlotNameFromTag(null)).toBeUndefined();
  });
});

describe('getAllocatablePresetIds', () => {
  const presets: Array<ResourcePreset> = [
    {
      id: 'id-cuda_shares_prest_10',
      name: 'id-cuda_shares_prest_10',
      resource_slots: { cpu: '2', mem: '4GB', 'cuda.shares': '10' },
      shared_memory: '1GB',
      allocatable: true,
    },
    {
      id: 'id-cuda_shares_prest_1',
      name: 'id-cuda_shares_prest_1',
      resource_slots: { cpu: '4', mem: '8GB', 'cuda.shares': '1' },
      shared_memory: '1GB',
      allocatable: false,
    },
    {
      id: 'id-cpu1_mem2g',
      name: 'id-cpu1_mem2g',
      resource_slots: { cpu: '1', mem: '2GB' },
      shared_memory: '1GB',
      allocatable: true,
    },
  ];

  const resourceLimits_cpu4_mem8g_cudashares1: MergedResourceLimits = {
    cpu: { max: 4 },
    mem: { max: '8GB' },
    accelerators: { 'cuda.shares': { max: 1 } },
  };

  const image_has_cuda_shares_min1_max1: Image = {
    id: 'id1',
    namespace: 'image1',
    architecture: 'arm64',
    name: 'registry/image:tag',
    labels: [],
    registry: 'registry1',
    tag: 'tag1',
    resource_limits: [{ key: 'cuda.shares', min: '1', max: '1' }],
    base_image_name: 'image',
    tags: [],
    version: 'tag',
    supported_accelerators: [],
  };

  it('should return presets when currentImage has accelerator limits', () => {
    const result = getAllocatablePresetIds(
      presets,
      resourceLimits_cpu4_mem8g_cudashares1,
      image_has_cuda_shares_min1_max1,
    );
    //  must compare the preset's resource slots with the resource limits even `check-preset` result has allocatable.
    expect(result).toEqual(['id-cuda_shares_prest_1']);
  });

  it('should return empty array when no presets match', () => {
    const noMatchPresets: Array<ResourcePreset> = [
      {
        id: 'id-preset4',
        name: 'preset4',
        allocatable: false,
        shared_memory: '1GB',
        resource_slots: { cpu: '10', mem: '16GB', 'not_existed.device': '5' },
      },
    ];
    const result = getAllocatablePresetIds(
      noMatchPresets,
      resourceLimits_cpu4_mem8g_cudashares1,
      image_has_cuda_shares_min1_max1,
    );
    expect(result).toEqual([]);
  });

  it('should handle empty presets array', () => {
    const result = getAllocatablePresetIds(
      [],
      resourceLimits_cpu4_mem8g_cudashares1,
      image_has_cuda_shares_min1_max1,
    );
    expect(result).toEqual([]);
  });

  it('should handle empty resourceLimits', () => {
    const result = getAllocatablePresetIds(
      presets,
      {
        cpu: {},
        mem: {},
        accelerators: {},
      },
      image_has_cuda_shares_min1_max1,
    );
    // Only presets that have cuda.shares minimum 1 should be returned.
    expect(result).toEqual([
      'id-cuda_shares_prest_10',
      'id-cuda_shares_prest_1',
    ]);
  });

  it('should handle empty image', () => {
    const result = getAllocatablePresetIds(
      presets,
      resourceLimits_cpu4_mem8g_cudashares1,
      undefined,
    );
    // Only compare with resource limits
    expect(result).toEqual(['id-cuda_shares_prest_1', 'id-cpu1_mem2g']);
  });

  it('should handle empty image and small mem limit', () => {
    const result = getAllocatablePresetIds(
      presets,
      {
        ...resourceLimits_cpu4_mem8g_cudashares1,
        mem: { max: '2GB' },
      },
      undefined,
    );
    // Only compare with resource limits
    expect(result).toEqual(['id-cpu1_mem2g']);
  });

  it('excludes presets whose shared memory exceeds the shmem cap', () => {
    const gib = 1024 ** 3;
    const shmemPresets: Array<ResourcePreset> = [
      {
        id: 'shm-1g',
        name: 'shm-1g',
        resource_slots: { cpu: '1', mem: '4GB' },
        shared_memory: String(gib),
        allocatable: true,
      },
      {
        id: 'shm-4g',
        name: 'shm-4g',
        resource_slots: { cpu: '1', mem: '8GB' },
        shared_memory: String(4 * gib),
        allocatable: true,
      },
      {
        id: 'shm-auto',
        name: 'shm-auto',
        resource_slots: { cpu: '1', mem: '8GB' },
        shared_memory: null,
        allocatable: true,
      },
    ];
    const limits = (shmemMax?: string): MergedResourceLimits => ({
      cpu: {},
      mem: {},
      accelerators: {},
      shmem: shmemMax ? { max: shmemMax } : undefined,
    });

    expect(
      getAllocatablePresetIds(shmemPresets, limits('2g'), undefined),
    ).toEqual(['shm-1g', 'shm-auto']);
    expect(getAllocatablePresetIds(shmemPresets, limits(), undefined)).toEqual([
      'shm-1g',
      'shm-4g',
      'shm-auto',
    ]);
  });

  it.each([
    ['64m', 64 * 1024 ** 2],
    ['1g', 1024 ** 3],
  ])('compares the bytes of the shared memory with a %s cap', (max, bytes) => {
    const withShmem = (id: string, size: number): ResourcePreset => ({
      id,
      name: id,
      resource_slots: { cpu: '1', mem: '4GB' },
      shared_memory: String(size),
      allocatable: true,
    });

    expect(
      getAllocatablePresetIds(
        [withShmem('at-cap', bytes), withShmem('over-cap', bytes + 1)],
        { cpu: {}, mem: {}, accelerators: {}, shmem: { max } },
        undefined,
      ),
    ).toEqual(['at-cap']);
  });

  it('should exclude presets requesting a slot the resource group lacks', () => {
    const result = getAllocatablePresetIds(
      presets,
      { cpu: {}, mem: {}, accelerators: {} },
      undefined,
      ['cpu', 'mem'],
    );
    expect(result).toEqual(['id-cpu1_mem2g']);
  });

  it('should keep presets whose missing slot is zero', () => {
    const result = getAllocatablePresetIds(
      [
        {
          id: 'id-cuda_zero',
          name: 'id-cuda_zero',
          resource_slots: { cpu: '1', mem: '2GB', 'cuda.shares': '0' },
          shared_memory: '1GB',
          allocatable: true,
        },
      ],
      { cpu: {}, mem: {}, accelerators: {} },
      undefined,
      ['cpu', 'mem'],
    );
    expect(result).toEqual(['id-cuda_zero']);
  });
});

describe('getUnavailableSlotNames', () => {
  it('lists non-zero slots missing from the available ones, ignoring shmem', () => {
    expect(
      getUnavailableSlotNames(
        {
          cpu: '1',
          mem: '2g',
          shmem: '1g',
          'cuda.shares': '0.5',
          'cuda.device': 0,
        },
        ['cpu', 'mem'],
      ),
    ).toEqual(['cuda.shares']);
  });
});

describe('getAutomaticShmem', () => {
  it('picks 1g once memory reaches 4g and the image minimum + 1g', () => {
    expect(getAutomaticShmem('4g', '1g')).toBe('1g');
    expect(getAutomaticShmem('8g', '2g')).toBe('1g');
  });

  it('falls back to the default below 4g or below the image minimum + 1g', () => {
    expect(getAutomaticShmem('2g', '1g')).toBe(AUTOMATIC_DEFAULT_SHMEM);
    expect(getAutomaticShmem('4g', '4g')).toBe(AUTOMATIC_DEFAULT_SHMEM);
  });

  it('never exceeds the cap when one is given', () => {
    expect(getAutomaticShmem('8g', '1g', '0.5g')).toBe('0.5g');
    expect(getAutomaticShmem('8g', '1g', '2g')).toBe('1g');
    expect(getAutomaticShmem('2g', '1g', '0.03125g')).toBe('0.03125g');
  });
});

describe('pickChangedResourceValues', () => {
  it('returns nothing when every value already matches', () => {
    expect(
      pickChangedResourceValues(
        { cpu: 2, mem: '4g', accelerator: 0, acceleratorType: 'cuda.device' },
        { cpu: 2, mem: '4g', accelerator: 0, acceleratorType: 'cuda.device' },
      ),
    ).toEqual({});
  });

  it('treats equal memory sizes in different units as unchanged', () => {
    expect(
      pickChangedResourceValues(
        { mem: '1g', shmem: '1024m' },
        { mem: '1024m', shmem: '1g' },
      ),
    ).toEqual({});
  });

  it('keeps only the entries that differ', () => {
    expect(
      pickChangedResourceValues(
        { cpu: 4, mem: '4g', accelerator: 1 },
        { cpu: 2, mem: '4g', accelerator: 1 },
      ),
    ).toEqual({ cpu: 4 });
  });

  it('keeps every entry when there is no current value', () => {
    expect(pickChangedResourceValues({ cpu: 1, mem: '2g' }, undefined)).toEqual(
      { cpu: 1, mem: '2g' },
    );
  });
});

describe('getAllocatablePresetIds with GPU memory', () => {
  const GiB = 1024 ** 3;
  const preset: ResourcePreset = {
    id: 'gpu-mem',
    name: 'gpu-mem',
    resource_slots: {
      cpu: '1',
      mem: String(GiB),
      'cuda.mem': String(16 * GiB),
    },
    shared_memory: null,
    allocatable: true,
  };
  const image = {
    resource_limits: [{ key: 'cuda.mem', min: '8g' }],
  } as unknown as Image;

  it.each([
    [80, ['gpu-mem']],
    [16, ['gpu-mem']],
    [8, []],
  ])('compares in GiB against a cap of %s GiB', (max, ids) => {
    expect(
      getAllocatablePresetIds(
        [preset],
        { accelerators: { 'cuda.mem': { max } } },
        image,
      ),
    ).toEqual(ids);
  });
});
