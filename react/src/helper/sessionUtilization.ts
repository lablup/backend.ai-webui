/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * The CPU percent of a session out of its slots. `cpu_util` counts one core as
 * 100, so a session of 4 cores that are all busy reads 400: divide the sum of
 * the kernels by the CPU slots of the session and cap at 100.
 */
export const toCpuUtilizationPercent = (
  coreSum: number,
  cpuSlots: number,
): number => (cpuSlots > 0 ? Math.min(coreSum / cpuSlots, 100) : 0);
