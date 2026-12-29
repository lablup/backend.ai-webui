/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toStatistic } from '../memberCards/ResourceUsageStatistics';
import { heldQuantities, toDomainUsageRows } from './domainAllocationData';
import { describe, expect, it } from 'vitest';

const group = (slotName: string, reserved: string, used: string) => ({
  key: { slotName },
  reserved: { sum: reserved },
  used: { sum: used },
});

const policy = (
  defaultForUnspecified: 'LIMITED' | 'UNLIMITED',
  totalResourceSlots: Array<{ slotName: string; quantity: string | null }> = [],
) => ({ defaultForUnspecified, totalResourceSlots });

describe('heldQuantities', () => {
  it('leaves out freed allocations; a pending one adds nothing', () => {
    // cpu: 2 running, 1 reserved, 4 freed; pending allocations carry 0 and 0.
    expect(
      heldQuantities([group('cpu', '1', '6')], [group('cpu', '0', '4')]),
    ).toEqual([{ slotName: 'cpu', quantity: 3 }]);
  });

  it('subtracts byte sums beyond 2^53 exactly', () => {
    expect(
      heldQuantities(
        [group('mem', '0', '90071992547409931024')],
        [group('mem', '0', '90071992547409929999')],
      ),
    ).toEqual([{ slotName: 'mem', quantity: 1025 }]);
  });

  it('never goes below zero', () => {
    expect(
      heldQuantities([group('cpu', '0', '1')], [group('cpu', '0', '2')]),
    ).toEqual([{ slotName: 'cpu', quantity: 0 }]);
  });
});

describe('toDomainUsageRows', () => {
  const used = [{ slotName: 'cpu', quantity: 2 }];
  const offered = new Set(['cpu', 'mem', 'cuda.device']);
  const limitsOf = (rows: ReturnType<typeof toDomainUsageRows>) =>
    Object.fromEntries(rows.map((row) => [row.resourceType, row.limit]));

  it('limits nothing without a policy', () => {
    expect(limitsOf(toDomainUsageRows(used, null, offered))).toEqual({
      cpu: null,
      mem: null,
      'cuda.device': null,
    });
  });

  it('gives an unlisted slot 0 under LIMITED and no limit under UNLIMITED', () => {
    const cpu = [{ slotName: 'cpu', quantity: '8' }];
    // A slot with a 0 limit and nothing used is left out, as on the project card.
    expect(
      limitsOf(toDomainUsageRows(used, policy('LIMITED', cpu), offered)),
    ).toEqual({ cpu: 8 });
    expect(
      limitsOf(toDomainUsageRows(used, policy('UNLIMITED', cpu), offered)),
    ).toEqual({ cpu: 8, mem: null, 'cuda.device': null });
  });

  it('reads a null quantity as no limit', () => {
    expect(
      limitsOf(
        toDomainUsageRows(
          used,
          policy('LIMITED', [{ slotName: 'mem', quantity: null }]),
          offered,
        ),
      ),
    ).toEqual({ cpu: 0, mem: null });
  });

  it('never shows an unreadable policy as unlimited', () => {
    const [cpu] = toDomainUsageRows(used, undefined, offered);
    expect(cpu).toMatchObject({ used: 2, isLimitUnknown: true });
    expect(toStatistic(cpu, undefined).used).toEqual({
      current: 2,
      total: undefined,
    });
  });
});
