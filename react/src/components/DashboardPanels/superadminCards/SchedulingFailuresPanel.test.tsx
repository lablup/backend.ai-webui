/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import SchedulingFailuresPanel from './SchedulingFailuresPanel';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../cards/ScopedCard', () => ({
  default: ({
    children,
  }: {
    children: (scope: unknown, key: string) => React.ReactNode;
  }) => children({}, 'key'),
}));

vi.mock('../useOpenSessionDetail', () => ({
  useOpenSessionDetail: () => null,
}));

vi.mock('../charts/DonutChart', () => ({
  default: ({
    rows,
    onRowClick,
  }: {
    rows: Array<{ key: string; value: number }>;
    onRowClick: (key: string) => void;
  }) =>
    rows.map((row) => (
      <button key={row.key} type="button" onClick={() => onRowClick(row.key)}>
        {`${row.key}:${row.value}`}
      </button>
    )),
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAISchedulingHistoryNodes: ({
    pagination,
  }: {
    pagination: { total: number };
  }) => <span>{`total:${pagination.total}`}</span>,
}));

type Filter = { toState?: { in?: string[]; notIn?: string[] } };

// The server's side of `toState`, over attempts that all failed while pending.
const attempts = ['pending', 'pending', 'pending'];
const count = ({ toState }: Filter) =>
  attempts.filter(
    (state) =>
      (!toState?.in || toState.in.includes(state)) &&
      !toState?.notIn?.includes(state),
  ).length;

const environment = createMockEnvironment();
const answer = () =>
  act(async () => {
    environment.mock.resolveMostRecentOperation((operation) => {
      const variables = operation.request.variables as Record<string, Filter>;
      const page = (filter: Filter) => ({
        totalCount: count(filter),
        items: [],
      });
      return {
        data: {
          pending: page(variables.pending),
          preparing: page(variables.preparing),
          creating: page(variables.creating),
          other: page(variables.other),
          histories: page(variables.filter),
        },
      };
    });
  });
const listedToState = () =>
  (environment.mock.getMostRecentOperation().request.variables.filter as Filter)
    .toState;

describe('SchedulingFailuresPanel', () => {
  it('lists every failure the chart counts, and one group from its row', async () => {
    const user = userEvent.setup();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <SchedulingFailuresPanel
            {...({
              scope: {},
              fetchKey: 'key',
              vars: {
                range: 'now-1d',
                timeRange: {
                  after: '2026-01-01T00:00:00.000Z',
                  before: '2026-01-02T00:00:00.000Z',
                },
              },
            } as unknown as React.ComponentProps<
              typeof SchedulingFailuresPanel
            >)}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(listedToState()).toBeUndefined();
    await answer();
    expect(screen.getByText('pending:3')).toBeTruthy();
    expect(screen.getByText('total:3')).toBeTruthy();

    await user.click(screen.getByText('pending:3'));
    expect(listedToState()).toEqual({ in: ['pending'] });
    await answer();

    await user.click(screen.getByText('other:0'));
    expect(listedToState()).toEqual({
      notIn: ['pending', 'preparing', 'creating'],
    });
  }, 90_000);
});
