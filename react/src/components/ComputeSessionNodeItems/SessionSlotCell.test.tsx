/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { SessionSlotCellTestQuery } from '../../__generated__/SessionSlotCellTestQuery.graphql';
import { toCpuUtilizationPercent } from '../../helper/sessionUtilization';
import {
  getUtilizationMetricName,
  toSessionPercents,
} from '../../hooks/useSessionUtilization';
import SessionSlotCell from './SessionSlotCell';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/**
 * FR-3922: while a session is transitional the manager frees kernel
 * allocations one by one, so the used slots collapse toward a single node's
 * worth. The cell must show the requested slots there, and keep showing the
 * used slots for a settled session.
 */

vi.mock('../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlotsDetails: () => ({
      mergedResourceSlots: {
        'cuda.device': {
          display_unit: 'GPU',
          number_format: { round_length: 0 },
        },
      },
    }),
  };
});

// A 120-node batch session: one node's worth still allocated, 120 nodes'
// worth originally requested.
const USED_SLOTS = [
  { slotName: 'cpu', quantity: '64' },
  { slotName: 'mem', quantity: '1657324077056' },
  { slotName: 'cuda.device', quantity: '8' },
];
const REQUESTED_SLOTS = [
  { slotName: 'cpu', quantity: '7680' },
  { slotName: 'mem', quantity: '198878889086976' },
  { slotName: 'cuda.device', quantity: '960' },
];

const TestRenderer: React.FC<{ type: 'cpu' | 'mem' | 'accelerator' }> = ({
  type,
}) => {
  const data = useLazyLoadQuery<SessionSlotCellTestQuery>(
    graphql`
      query SessionSlotCellTestQuery($id: UUID!) @relay_test_operation {
        session(id: $id) {
          ...SessionSlotCellFragment
        }
      }
    `,
    { id: '11111111-1111-4111-8111-111111111111' },
  );
  if (!data.session) return null;
  return <SessionSlotCell type={type} sessionFrgmt={data.session} />;
};

const renderCell = (status: string, type: 'cpu' | 'mem' | 'accelerator') => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Session: () => ({
        id: 'session-id',
        state: status,
        tag: null,
        resourceAllocation: {
          requested: REQUESTED_SLOTS,
          used: USED_SLOTS,
        },
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <TestRenderer type={type} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('SessionSlotCell transitional slot source (FR-3922)', () => {
  it('shows the requested CPU count while the session is TERMINATING', async () => {
    renderCell('TERMINATING', 'cpu');
    expect(await screen.findByText('7680')).toBeInTheDocument();
    expect(screen.queryByText('64')).not.toBeInTheDocument();
  });

  it('shows the requested accelerator count while the session is TERMINATING', async () => {
    renderCell('TERMINATING', 'accelerator');
    expect(await screen.findByText('960')).toBeInTheDocument();
    expect(screen.queryByText('8')).not.toBeInTheDocument();
  });

  it('shows the used CPU count for a RUNNING session', async () => {
    renderCell('RUNNING', 'cpu');
    expect(await screen.findByText('64')).toBeInTheDocument();
    expect(screen.queryByText('7680')).not.toBeInTheDocument();
  });

  it('shows the used accelerator count for a RUNNING session', async () => {
    renderCell('RUNNING', 'accelerator');
    expect(await screen.findByText('8')).toBeInTheDocument();
    expect(screen.queryByText('960')).not.toBeInTheDocument();
  });
});

describe('getUtilizationMetricName', () => {
  it('maps a slot name to its utilization gauge name', () => {
    expect(getUtilizationMetricName('cpu')).toBe('cpu_util');
    expect(getUtilizationMetricName('mem')).toBe('mem');
    expect(getUtilizationMetricName('cuda.device')).toBe('cuda_util');
  });
});

describe('cpu utilization', () => {
  const series = (...values: string[]) =>
    values.map((value, index) => ({
      metric: [
        { key: 'backendai_session_id', value: 's1' },
        { key: 'backendai_kernel_id', value: `k${index}` },
      ],
      values: [{ value }],
    }));

  it('reads 45 for a 2-core session that uses 45% of each core', () => {
    // Each kernel holds one core and reports 45 (one core is 100).
    const coreSum = toSessionPercents(series('45', '45'), 'cpu_util').s1;
    expect(coreSum).toBe(90);
    expect(toCpuUtilizationPercent(coreSum as number, 2)).toBe(45);
  });

  it('caps the percent at 100', () => {
    expect(toCpuUtilizationPercent(400, 2)).toBe(100);
  });

  it('averages the other metrics over the kernels', () => {
    expect(toSessionPercents(series('40', '60'), 'mem').s1).toBe(50);
  });
});
