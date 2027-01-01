/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import AllocationHistoryStatistics, {
  toDailyUsage,
} from './AllocationHistoryStatistics';
import { act, render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

dayjs.extend(utc);

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return {
    useTranslation: () => ({ t, i18n: { language: 'en' }, ready: true }),
    // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});
vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentScope: () => ({ userId: 'user-1' }),
  useResourceGroupsForCurrentProject: () => ({
    nonSftpResourceGroups: [{ id: 'group-1' }],
  }),
}));
vi.mock('../../../hooks/useThemeMode', () => ({
  useThemeMode: () => ({ isDarkMode: false }),
}));
// jsdom has no layout, so each chart is replaced by the values it was given.
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) =>
    children,
  BarChart: ({ data }: { data: Array<{ value: number }> }) => (
    <div data-testid="chart">{data.map((d) => d.value).join(',')}</div>
  ),
  Bar: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

const SECONDS_PER_DAY = 24 * 60 * 60;
const GIB = 1024 ** 3;

const slotTypes = [
  { slotName: 'cpu', slotType: 'COUNT' },
  { slotName: 'mem', slotType: 'BYTES' },
  { slotName: 'cuda.device', slotType: 'COUNT' },
  { slotName: 'cuda.mem', slotType: 'BYTES' },
] as const;

const bucketOf = (
  periodStart: string,
  usage: Record<string, number>,
): Parameters<typeof toDailyUsage>[0][number] => ({
  periodStart,
  averageDailyUsage: Object.entries(usage).map(([slotName, amount]) => ({
    slotName,
    // The server reports quantity times seconds.
    quantity: String(amount * SECONDS_PER_DAY),
  })),
});

describe('toDailyUsage', () => {
  it('adds a byte accelerator slot to the GPU memory, not to the GPU count', () => {
    const [day] = toDailyUsage(
      [bucketOf('2026-12-01', { 'cuda.mem': 8 * GIB })],
      slotTypes,
    );

    expect(day).toMatchObject({ gpu: 0, gpuMem: 8 * GIB });
  });

  it('counts a device slot as GPUs', () => {
    const [day] = toDailyUsage(
      [bucketOf('2026-12-01', { 'cuda.device': 1 })],
      slotTypes,
    );

    expect(day).toMatchObject({ gpu: 1, gpuMem: 0 });
  });

  it('keeps CPU and memory apart from the accelerators', () => {
    const [day] = toDailyUsage(
      [bucketOf('2026-12-01', { cpu: 4, mem: 16 * GIB })],
      slotTypes,
    );

    expect(day).toMatchObject({ cpu: 4, mem: 16 * GIB, gpu: 0, gpuMem: 0 });
  });

  it('counts a slot of an unknown type', () => {
    const [day] = toDailyUsage(
      [bucketOf('2026-12-01', { 'npu.mem': 2 })],
      slotTypes,
    );

    expect(day).toMatchObject({ gpu: 2, gpuMem: 0 });
  });
});

describe('AllocationHistoryStatistics', () => {
  it('shows the GPU memory in GiB below the GPU chart', async () => {
    const today = dayjs.utc().format('YYYY-MM-DD');
    const environment = createMockEnvironment();
    const resolve: Parameters<
      typeof environment.mock.resolveMostRecentOperation
    >[0] = (operation) =>
      MockPayloadGenerator.generate(operation, {
        SessionPage: () => ({ totalCount: 0 }),
        ResourceSlotTypePage: () => ({ items: slotTypes }),
        UserUsageBucketPage: () => ({
          items: [bucketOf(today, { 'cuda.device': 1, 'cuda.mem': 8 * GIB })],
        }),
      });

    await act(async () => {
      render(
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={<div>loading</div>}>
            <AllocationHistoryStatistics />
          </Suspense>
        </RelayEnvironmentProvider>,
      );
    });
    // The session counts and slot types first, then the usage buckets.
    await act(async () => environment.mock.resolveMostRecentOperation(resolve));
    await act(async () => environment.mock.resolveMostRecentOperation(resolve));

    expect(
      screen.getAllByRole('heading', { level: 5 }).map((h) => h.textContent),
    ).toEqual(['Sessions', 'CPU', 'Memory', 'GPU', 'GPU Memory']);
    const values = screen
      .getAllByTestId('chart')
      .map((chart) => chart.textContent);
    expect(values[3]).toBe('0,0,0,0,0,0,1');
    expect(values[4]).toBe('0,0,0,0,0,0,8');
  });
});
