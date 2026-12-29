/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { UsageRow } from '../memberCards/memberCardData';
import ResourceAllocationPanel from './ResourceAllocationPanel';
import { act, render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const current = vi.hoisted(() => ({ projectId: 'project-a' }));
vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentScope: () => current,
}));

// The title's link button needs the app's data router.
vi.mock('../PanelDetailLinkButton', () => ({ default: () => null }));

vi.mock('../DashboardResourceGroups', () => ({
  useDashboardResourceGroups: () => ({
    defaultResourceGroup: null,
    offeredSlots: new Set(['cpu', 'mem']),
  }),
}));

vi.mock('../memberCards/ResourceUsageStatistics', () => ({
  default: ({ rows }: { rows: ReadonlyArray<UsageRow> }) => (
    <span data-testid="rows">
      {rows
        .map((row) =>
          [
            row.resourceType,
            row.used,
            row.isLimitUnknown ? '?' : row.limit,
          ].join(':'),
        )
        .join(' ')}
    </span>
  ),
}));

const sums = (cpu: string, error: string | null = null) => [
  {
    error,
    groups: error
      ? []
      : [
          {
            key: { slotName: 'cpu' },
            reserved: { sum: '0' },
            used: { sum: cpu },
          },
        ],
  },
];

const renderDomainCard = () => {
  const environment = createMockEnvironment();
  const view = render(
    <RelayEnvironmentProvider environment={environment}>
      <ResourceAllocationPanel
        {...({
          scope: {
            kind: 'projects',
            projectIds: 'all',
            domain: { id: 'domain-1', name: 'default' },
          },
          fetchKey: 'key',
        } as unknown as React.ComponentProps<typeof ResourceAllocationPanel>)}
      />
    </RelayEnvironmentProvider>,
  );
  const variables = () =>
    environment.mock.getMostRecentOperation().request.variables;
  const answer = (data: Record<string, unknown>) =>
    act(async () => {
      environment.mock.resolveMostRecentOperation(() => ({ data }));
    });
  return { view, variables, answer };
};

describe('ResourceAllocationPanel on the superadmin page', () => {
  it('asks the same thing whatever the current project is', () => {
    current.projectId = 'project-a';
    const first = renderDomainCard();
    const firstVariables = first.variables();
    first.view.unmount();
    current.projectId = 'project-b';
    expect(renderDomainCard().variables()).toEqual(firstVariables);
    expect(firstVariables).toEqual({ domainId: 'domain-1' });
  });

  it('shows what unfinished sessions hold against the domain policy', async () => {
    const card = renderDomainCard();
    await card.answer({
      domain: {
        resourcePolicyId: 'policy-1',
        resourcePolicy: {
          defaultForUnspecified: 'UNLIMITED',
          totalResourceSlots: [{ slotName: 'cpu', quantity: '8' }],
        },
      },
      allAllocations: sums('5'),
      freedAllocations: sums('3'),
    });
    expect(screen.getByTestId('rows')).toHaveTextContent('cpu:2:8 mem:0:');
    expect(screen.queryByText('dashboard.card.LimitUnreadable')).toBeNull();
  });

  it('says a policy the viewer may not read is unreadable', async () => {
    const card = renderDomainCard();
    await card.answer({
      domain: { resourcePolicyId: 'policy-1', resourcePolicy: null },
      allAllocations: sums('2'),
      freedAllocations: sums('0'),
    });
    expect(screen.getByTestId('rows')).toHaveTextContent('cpu:2:? mem:0:?');
    expect(
      screen.getByText('dashboard.card.LimitUnreadable'),
    ).toBeInTheDocument();
  });

  it('shows the card error, not zero, when a sum is refused', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const card = renderDomainCard();
    await card.answer({
      domain: { resourcePolicyId: null, resourcePolicy: null },
      allAllocations: sums('2'),
      freedAllocations: sums('0', 'refused'),
    });
    expect(screen.queryByTestId('rows')).toBeNull();
    expect(
      screen.getAllByText('comp:BAIBoardItemErrorBoundary.UnexpectedError'),
    ).not.toHaveLength(0);
  });
});
