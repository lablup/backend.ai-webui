/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toContainerMetricsQuery } from './SessionMetricGraph';
import { describe, expect, it } from 'vitest';

describe('toContainerMetricsQuery', () => {
  it('reads the raw values as one series per metric', () => {
    expect(
      toContainerMetricsQuery('sum(backendai_container_utilization)'),
    ).toBe(
      'sum by (container_metric_name) (backendai_container_utilization{value_type="current"})',
    );
  });
});
