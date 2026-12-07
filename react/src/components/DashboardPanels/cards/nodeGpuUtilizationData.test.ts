/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  GPU_UTIL_PRESET_PREFILL,
  GPU_UTIL_SOURCES,
  gpuUtilGroupOptions,
  gpuUtilStep,
  pickGpuUtilPreset,
  seriesKey,
  toNodeGpuRows,
  toNodeGpuSeries,
} from './nodeGpuUtilizationData';

const [AGENT, DCGM] = GPU_UTIL_SOURCES;
const AGENT_CUDA_TEMPLATE =
  'avg by (${{group_by}})(backendai_device_utilization{device_metric_name="cuda_util",value_type="current",${{labels}}})';
const DCGM_TEMPLATE =
  'avg by (${{group_by}})(DCGM_FI_DEV_GPU_UTIL{${{labels}}})';

describe('GPU_UTIL_PRESET_PREFILL', () => {
  it('averages the agent cuda_util metric per agent and is the preset the card picks', () => {
    expect(GPU_UTIL_PRESET_PREFILL).toEqual({
      name: 'backendai-gpu-utilization-by-node',
      description: 'GPU utilization per node from the Backend.AI agents',
      metricName: 'backendai_device_utilization',
      queryTemplate: AGENT_CUDA_TEMPLATE,
      filterLabels: ['agent_id'],
      groupLabels: ['agent_id'],
    });
    const picked = pickGpuUtilPreset([{ ...GPU_UTIL_PRESET_PREFILL, rank: 0 }]);
    expect(picked?.source.metricName).toBe('backendai_device_utilization');
    expect(
      gpuUtilGroupOptions(GPU_UTIL_PRESET_PREFILL.groupLabels, picked!.source),
    ).toEqual({ filterLabels: [], groupLabels: ['agent_id'] });
  });
});

describe('pickGpuUtilPreset', () => {
  it('picks an agent preset that selects cuda_util', () => {
    const picked = pickGpuUtilPreset([
      {
        id: 'agent',
        metricName: 'backendai_device_utilization',
        queryTemplate: AGENT_CUDA_TEMPLATE,
        rank: 0,
      },
    ]);
    expect(picked?.preset.id).toBe('agent');
    expect(picked?.source.nodeLabel).toBe('agent_id');
  });

  it('skips an agent preset over another device metric', () => {
    expect(
      pickGpuUtilPreset([
        {
          metricName: 'backendai_device_utilization',
          queryTemplate:
            'avg by (${{group_by}})(backendai_device_utilization{device_metric_name="cpu_util",${{labels}}})',
          rank: 0,
        },
      ]),
    ).toBeNull();
  });

  it('picks the lowest-ranked preset over the dcgm GPU utilization metric', () => {
    const picked = pickGpuUtilPreset([
      {
        id: 'mem',
        metricName: 'DCGM_FI_DEV_FB_USED',
        queryTemplate: '',
        rank: 0,
      },
      {
        id: 'second',
        metricName: 'DCGM_FI_DEV_GPU_UTIL',
        queryTemplate: DCGM_TEMPLATE,
        rank: 5,
      },
      {
        id: 'first',
        metricName: 'DCGM_FI_DEV_GPU_UTIL',
        queryTemplate: DCGM_TEMPLATE,
        rank: 2,
      },
    ]);
    expect(picked?.preset.id).toBe('first');
    expect(picked?.source.nodeLabel).toBe('Hostname');
  });

  it('takes the lower rank across sources, and the agent preset on a tie', () => {
    const dcgm = {
      id: 'dcgm',
      metricName: 'DCGM_FI_DEV_GPU_UTIL',
      queryTemplate: DCGM_TEMPLATE,
    };
    const agent = {
      id: 'agent',
      metricName: 'backendai_device_utilization',
      queryTemplate: AGENT_CUDA_TEMPLATE,
    };
    expect(
      pickGpuUtilPreset([
        { ...agent, rank: 3 },
        { ...dcgm, rank: 1 },
      ])?.preset.id,
    ).toBe('dcgm');
    expect(
      pickGpuUtilPreset([
        { ...dcgm, rank: 1 },
        { ...agent, rank: 1 },
      ])?.preset.id,
    ).toBe('agent');
  });

  it('finds none when no preset charts GPU utilization', () => {
    expect(
      pickGpuUtilPreset([
        { metricName: 'container_cpu_used', queryTemplate: '', rank: 0 },
      ]),
    ).toBeNull();
  });
});

describe('gpuUtilGroupOptions', () => {
  it('groups by the source node label only when the preset allows it', () => {
    expect(gpuUtilGroupOptions(['gpu', 'Hostname'], DCGM)).toEqual({
      filterLabels: [],
      groupLabels: ['Hostname'],
    });
    expect(gpuUtilGroupOptions(['agent_id'], AGENT)).toEqual({
      filterLabels: [],
      groupLabels: ['agent_id'],
    });
    expect(gpuUtilGroupOptions(['Hostname'], AGENT)).toEqual({
      filterLabels: [],
      groupLabels: [],
    });
  });
});

describe('gpuUtilStep', () => {
  const windowOf = (hours: number) => ({
    after: '2026-12-01T00:00:00.000Z',
    before: new Date(
      new Date('2026-12-01T00:00:00.000Z').getTime() + hours * 3_600_000,
    ).toISOString(),
  });

  it('draws about 120 points over the window', () => {
    expect(gpuUtilStep(windowOf(24))).toBe('720s');
    expect(gpuUtilStep(windowOf(24 * 7))).toBe('5040s');
  });

  it('never steps below 30 seconds', () => {
    expect(gpuUtilStep(windowOf(1))).toBe('30s');
  });
});

describe('toNodeGpuSeries', () => {
  const sample = (timestamp: number, value: string) => ({ timestamp, value });

  it('names a line by its agent_id label for the agent metric', () => {
    expect(
      toNodeGpuSeries(
        [
          {
            metric: [{ key: 'agent_id', value: 'i-00000bf6' }],
            values: [sample(1_700_000_000, '12')],
          },
        ],
        AGENT,
      ).map(({ name }) => name),
    ).toEqual(['i-00000bf6']);
  });

  it('names a line by its Hostname label and reads values in epoch ms', () => {
    expect(
      toNodeGpuSeries(
        [
          {
            metric: [
              { key: 'Hostname', value: 'gpu-02' },
              { key: 'gpu', value: '0' },
            ],
            values: [sample(1_700_000_000, '42.5')],
          },
        ],
        DCGM,
      ),
    ).toEqual([
      {
        name: 'gpu-02',
        points: [{ timestamp: 1_700_000_000_000, value: 42.5 }],
      },
    ]);
  });

  it('falls back to the other labels, then to the metric name', () => {
    const series = toNodeGpuSeries(
      [
        {
          metric: [
            { key: '__name__', value: 'DCGM_FI_DEV_GPU_UTIL' },
            { key: 'instance', value: '10.0.0.1:9400' },
            { key: 'gpu', value: '1' },
          ],
          values: [sample(1, '1')],
        },
        { metric: [], values: [sample(1, '2')] },
      ],
      DCGM,
    );
    expect(series.map(({ name }) => name)).toEqual([
      'DCGM_FI_DEV_GPU_UTIL',
      'instance=10.0.0.1:9400, gpu=1',
    ]);
  });

  it('names lines that share a Hostname by their other labels', () => {
    const series = toNodeGpuSeries(
      ['0', '1'].map((gpu) => ({
        metric: [
          { key: 'Hostname', value: 'gpu-01' },
          { key: 'gpu', value: gpu },
        ],
        values: [sample(1, '1')],
      })),
      DCGM,
    );
    expect(series.map(({ name }) => name)).toEqual([
      'Hostname=gpu-01, gpu=0',
      'Hostname=gpu-01, gpu=1',
    ]);
  });

  it('names a host by its Hostname when its other lines have no samples', () => {
    const series = toNodeGpuSeries(
      ['0', '1'].map((gpu) => ({
        metric: [
          { key: 'Hostname', value: 'gpu-01' },
          { key: 'gpu', value: gpu },
        ],
        values: [sample(1, gpu === '0' ? '1' : 'NaN')],
      })),
      DCGM,
    );
    expect(series.map(({ name }) => name)).toEqual(['gpu-01']);
  });

  it('drops non-numeric samples and the lines left without any', () => {
    const series = toNodeGpuSeries(
      [
        {
          metric: [{ key: 'Hostname', value: 'a' }],
          values: [sample(1, 'NaN'), sample(2, '+Inf'), sample(3, '7')],
        },
        {
          metric: [{ key: 'Hostname', value: 'b' }],
          values: [sample(1, 'NaN')],
        },
      ],
      DCGM,
    );
    expect(series).toEqual([
      { name: 'a', points: [{ timestamp: 3000, value: 7 }] },
    ]);
  });

  it('orders lines by name so colours stay put across refreshes', () => {
    const series = toNodeGpuSeries(
      ['gpu-b', 'gpu-a'].map((host) => ({
        metric: [{ key: 'Hostname', value: host }],
        values: [sample(1, '1')],
      })),
      DCGM,
    );
    expect(series.map(({ name }) => name)).toEqual(['gpu-a', 'gpu-b']);
  });
});

describe('toNodeGpuRows', () => {
  it('merges the lines into one row per timestamp, in time order', () => {
    const rows = toNodeGpuRows([
      {
        name: 'a',
        points: [
          { timestamp: 2000, value: 20 },
          { timestamp: 1000, value: 10 },
        ],
      },
      { name: 'b', points: [{ timestamp: 1000, value: 50 }] },
    ]);
    expect(rows).toEqual([
      { x: 1000, [seriesKey(0)]: 10, [seriesKey(1)]: 50 },
      { x: 2000, [seriesKey(0)]: 20 },
    ]);
  });

  it('keeps a line named x apart from the time key', () => {
    const rows = toNodeGpuRows([
      { name: 'x', points: [{ timestamp: 1000, value: 3 }] },
    ]);
    expect(rows).toEqual([{ x: 1000, [seriesKey(0)]: 3 }]);
  });
});
