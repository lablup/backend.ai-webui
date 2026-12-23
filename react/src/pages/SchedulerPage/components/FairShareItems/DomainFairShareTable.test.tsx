/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import DomainFairShareTable from './DomainFairShareTable';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { BAIResourceSlotsProvider } from 'backend.ai-ui';

// The fragment key is the data itself.
vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useFragment: (_fragment: unknown, data: unknown) => data,
}));
vi.mock('./DomainResourceGroupWarningIcon', () => ({ default: () => null }));

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

describe('DomainFairShareTable', () => {
  it('shows a memory usage below 0.01 GiB instead of failing', () => {
    render(
      <BAIResourceSlotsProvider
        resourceSlots={{
          mem: {
            slot_name: 'mem',
            human_readable_name: 'Memory',
            description: 'Memory',
            display_unit: 'GiB',
            number_format: { binary: true, round_length: 0 },
            display_icon: 'ram',
          },
        }}
      >
        <DomainFairShareTable
          selectedRows={[]}
          onRowSelect={() => {}}
          domainFairShareNodeFragment={
            [
              {
                id: 'domain-1',
                domainId: 'default',
                weight: 1,
                effectiveWeight: 1,
                calculationSnapshot: {
                  fairShareFactor: 1,
                  averageDailyDecayedUsage: [
                    { slotName: 'mem', quantity: '0.004' },
                  ],
                },
                domain: { name: 'default', state: 'ACTIVE' },
              },
            ] as any
          }
        />
      </BAIResourceSlotsProvider>,
    );
    expect(screen.getByText('<0.01')).toBeInTheDocument();
  });
});
