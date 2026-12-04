/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SESSION_STATUSES } from '../sessionFilterProperties';
import { withinWindow } from '../timeRange';
import {
  AUDIT_ENTITY_TYPES,
  GPU_UTIL_METRIC,
  LAUNCH_OUTCOME_STATUSES,
  entityTypeFailureFilters,
  gpuUtilGroupOptions,
  gpuUtilStep,
  groupFailureCauses,
  normalizeFailureMessage,
  pickGpuUtilPreset,
  seriesKey,
  toNodeGpuRows,
  toNodeGpuSeries,
  launchOutcomeFilter,
  queueWaitStats,
} from './superadminCardData';

describe('entityTypeFailureFilters', () => {
  const window = {
    after: '2026-10-26T00:00:00.000Z',
    before: '2026-10-27T00:00:00.000Z',
  };

  it('counts failures per listed entity type and every other type once', () => {
    const filters = entityTypeFailureFilters(window);
    expect(Object.keys(filters)).toHaveLength(AUDIT_ENTITY_TYPES.length + 1);
    expect(filters.resourceGroup.entityType).toEqual({
      equals: 'resource_group',
    });
    expect(filters.other.entityType).toEqual({
      notIn: [...AUDIT_ENTITY_TYPES],
    });
  });

  it('filters the window as two ANDed bounds and failures as ERROR or DENIED', () => {
    const { session } = entityTypeFailureFilters(window);
    expect(session.AND).toEqual(withinWindow('createdAt', window).AND);
    expect(session.status).toEqual({ in: ['ERROR', 'DENIED'] });
  });
});

describe('launchOutcomeFilter', () => {
  const window = {
    after: '2026-10-26T00:00:00.000Z',
    before: '2026-10-27T00:00:00.000Z',
  };

  it('narrows the window to the outcome statuses', () => {
    expect(launchOutcomeFilter(window, 'pending')).toBe(
      'created_at >= "2026-10-26T00:00:00.000Z" & created_at < "2026-10-27T00:00:00.000Z" & status in ["PENDING","PREEMPTED","RESCHEDULING","RESERVED"]',
    );
  });

  it('puts every legacy session status in exactly one outcome', () => {
    const all = Object.values(LAUNCH_OUTCOME_STATUSES).flat();
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...SESSION_STATUSES].sort());
  });
});

describe('queueWaitStats', () => {
  const at = (seconds: number) =>
    new Date(Date.UTC(2026, 9, 26, 0, 0, seconds)).toISOString();

  it('averages and takes the median of the scheduled sessions only', () => {
    expect(
      queueWaitStats([
        { created_at: at(0), scheduled_at: at(10) },
        { created_at: at(0), scheduled_at: at(20) },
        { created_at: at(0), scheduled_at: at(60) },
        { created_at: at(0), scheduled_at: at(70) },
        { created_at: at(0), scheduled_at: null },
      ]),
    ).toEqual({ sampled: 4, meanMs: 40_000, medianMs: 40_000 });
  });

  it('takes the middle wait of an odd sample', () => {
    expect(
      queueWaitStats([
        { created_at: at(0), scheduled_at: at(5) },
        { created_at: at(0), scheduled_at: at(1) },
        { created_at: at(0), scheduled_at: at(90) },
      ])?.medianMs,
    ).toBe(5_000);
  });

  it('is null when no session was scheduled', () => {
    expect(queueWaitStats([{ created_at: at(0), scheduled_at: null }])).toBe(
      null,
    );
  });
});

describe('groupFailureCauses', () => {
  it('masks ids so one cause about many entities groups as one', () => {
    expect(
      normalizeFailureMessage(
        'Session 3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f not found  (port 30123)',
      ),
    ).toBe('Session <id> not found (port <n>)');
  });

  it('masks times, hex ids and decimals too', () => {
    expect(
      normalizeFailureMessage(
        'container 9f86d081884c7d65 failed at 2026-11-17T10:20:31Z asking 12.5 GiB',
      ),
    ).toBe('container <id> failed at <time> asking <n> GiB');
  });

  it('keeps a long plain number a number, not an id', () => {
    expect(normalizeFailureMessage('requested 10737418240 bytes')).toBe(
      'requested <n> bytes',
    );
  });

  it('groups by action and message, most frequent first, with shares', () => {
    const causes = groupFailureCauses([
      { actionName: 'create', description: 'quota exceeded' },
      { actionName: 'create', description: 'quota exceeded' },
      { actionName: 'create', description: 'image not found' },
      { actionName: 'delete', description: 'quota exceeded' },
    ]);
    expect(
      causes.map(({ actionName, message, count, percent }) => [
        actionName,
        message,
        count,
        percent,
      ]),
    ).toEqual([
      ['create', 'quota exceeded', 2, 50],
      ['create', 'image not found', 1, 25],
      ['delete', 'quota exceeded', 1, 25],
    ]);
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
      groupLabels: ['Hostname'],
    });
    expect(gpuUtilGroupOptions(['gpu'])).toBeNull();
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
