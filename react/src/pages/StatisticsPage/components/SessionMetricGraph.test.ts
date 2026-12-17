/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { metricFilterLabels } from './SessionMetricGraph';
import { describe, expect, it } from 'vitest';

describe('metricFilterLabels', () => {
  it('sends a different metric name per graph with the raw value type', () => {
    expect(metricFilterLabels('cpu_util')).toEqual([
      { key: 'container_metric_name', value: 'cpu_util' },
      { key: 'value_type', value: 'current' },
    ]);
    expect(metricFilterLabels('mem')).not.toEqual(
      metricFilterLabels('cpu_util'),
    );
    expect(metricFilterLabels('mem')[0].value).toBe('mem');
  });
});
