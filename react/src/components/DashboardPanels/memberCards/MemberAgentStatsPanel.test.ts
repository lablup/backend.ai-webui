/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { agentSlotTotals } from './MemberAgentStatsPanel';
import { describe, expect, it } from 'vitest';

describe('agentSlotTotals', () => {
  it('sums capacity and usage per slot and derives what is free', () => {
    expect(
      agentSlotTotals([
        {
          resources: [
            { slotName: 'cpu', capacity: '8', used: '2' },
            { slotName: 'mem', capacity: '1000', used: '400' },
            { slotName: 'cuda.shares', capacity: '2', used: '0' },
          ],
        },
        {
          resources: [
            { slotName: 'cpu', capacity: '4', used: '4' },
            { slotName: 'mem', capacity: '500', used: '500' },
            { slotName: 'cuda.shares', capacity: '0', used: '1' },
          ],
        },
        { resources: [] },
      ]),
    ).toEqual({
      capacity: { cpu: 12, mem: 1500, 'cuda.shares': 2 },
      used: { cpu: 6, mem: 900, 'cuda.shares': 1 },
      free: { cpu: 6, mem: 600, 'cuda.shares': 1 },
    });
  });
});
