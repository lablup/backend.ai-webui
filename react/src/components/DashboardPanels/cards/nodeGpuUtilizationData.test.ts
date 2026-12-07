/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  GPU_UTIL_METRIC,
  GPU_UTIL_PRESET_PREFILL,
  gpuUtilGroupOptions,
  gpuUtilStep,
  pickGpuUtilPreset,
  seriesKey,
  toNodeGpuRows,
  toNodeGpuSeries,
} from './nodeGpuUtilizationData';

describe('GPU_UTIL_PRESET_PREFILL', () => {
  it('averages the dcgm metric per Hostname and is the preset the card picks', () => {
    expect(GPU_UTIL_PRESET_PREFILL).toMatchObject({
      metricName: 'DCGM_FI_DEV_GPU_UTIL',
      queryTemplate:
        'avg by (${{group_by}})(DCGM_FI_DEV_GPU_UTIL{${{labels}}})',
      filterLabels: ['Hostname'],
      groupLabels: ['Hostname'],
    });
    expect(
      pickGpuUtilPreset([{ ...GPU_UTIL_PRESET_PREFILL, rank: 0 }]),
    ).not.toBeNull();
    expect(gpuUtilGroupOptions(GPU_UTIL_PRESET_PREFILL.groupLabels)).toEqual({
      filterLabels: [],
      groupLabels: ['Hostname'],
    });
  });
});

describe('pickGpuUtilPreset', () => {
  it('picks the lowest-ranked preset over the dcgm GPU utilization metric', () => {
    const presets = [
      { id: 'mem', metricName: 'DCGM_FI_DEV_FB_USED', rank: 0 },
      { id: 'second', metricName: GPU_UTIL_METRIC, rank: 5 },
      { id: 'first', metricName: GPU_UTIL_METRIC, rank: 2 },
    ];
    expect(pickGpuUtilPreset(presets)?.id).toBe('first');
  });

  it('finds none when no preset charts the metric', () => {
    expect(
      pickGpuUtilPreset([{ metricName: 'container_cpu_used', rank: 0 }]),
    ).toBeNull();
  });
});

describe('gpuUtilGroupOptions', () => {
  it('groups by node only when the preset allows the Hostname label', () => {
    expect(gpuUtilGroupOptions(['gpu', 'Hostname'])).toEqual({
      filterLabels: [],
      groupLabels: ['Hostname'],
    });
    expect(gpuUtilGroupOptions(['gpu'])).toEqual({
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

  it('never steps below the 30 second dcgm scrape interval', () => {
    expect(gpuUtilStep(windowOf(1))).toBe('30s');
  });
});

describe('toNodeGpuSeries', () => {
  const sample = (timestamp: number, value: string) => ({ timestamp, value });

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
        GPU_UTIL_METRIC,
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
            { key: '__name__', value: GPU_UTIL_METRIC },
            { key: 'instance', value: '10.0.0.1:9400' },
            { key: 'gpu', value: '1' },
          ],
          values: [sample(1, '1')],
        },
        { metric: [], values: [sample(1, '2')] },
      ],
      GPU_UTIL_METRIC,
    );
    expect(series.map(({ name }) => name)).toEqual([
      GPU_UTIL_METRIC,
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
      GPU_UTIL_METRIC,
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
      GPU_UTIL_METRIC,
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
      GPU_UTIL_METRIC,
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
      GPU_UTIL_METRIC,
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
