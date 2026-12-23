/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toSessionUtilizationQuery } from './useSessionUtilization';
import { describe, expect, it } from 'vitest';

describe('toSessionUtilizationQuery', () => {
  it('reads the percent of every metric, one series per kernel', () => {
    expect(
      toSessionUtilizationQuery('sum(backendai_container_utilization)', [
        'cpu_util',
        'mem',
      ]),
    ).toBe(
      'sum by (backendai_session_id,backendai_kernel_id,value_type,container_metric_name) (backendai_container_utilization{container_metric_name=~"cpu_util|mem",value_type="pct"})',
    );
  });
});
