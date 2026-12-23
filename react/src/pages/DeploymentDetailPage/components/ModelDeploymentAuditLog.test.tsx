/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ScopedAuditLogViewProps } from '../../../components/ScopedAuditLog';
import ModelDeploymentAuditLog from './ModelDeploymentAuditLog';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

// The table is BUI's; what is under test is which records and total it gets.
vi.mock('../../../components/ScopedAuditLog', () => ({
  ScopedAuditLogView: (props: ScopedAuditLogViewProps) => (
    <>
      <ul>
        {props.items.map((item: any) => (
          <li key={item.createdAt}>{item.createdAt}</li>
        ))}
      </ul>
      <output>{`total ${props.total} page ${props.current}`}</output>
      {props.isRefetching && <p>loading</p>}
      <button onClick={props.onRefresh}>refresh</button>
      <button
        onClick={() => props.onPageChange(props.current + 1, props.pageSize)}
      >
        next
      </button>
      <button
        onClick={() =>
          props.onFilterChange({ actionName: { contains: 'terminate' } })
        }
      >
        filter
      </button>
    </>
  ),
}));

const at = (second: number) =>
  `2026-01-01T00:00:${String(second).padStart(2, '0')}Z`;

// Newest first, mixed unevenly, so that a page takes records from both lists.
const ALL = Array.from({ length: 25 }, (_value, index) => at(25 - index));
const RECORDS = {
  deployment: ALL.filter((_value, index) => index % 3 === 0 || index > 18),
  model_deployment: ALL.filter(
    (_value, index) => index % 3 !== 0 && index <= 18,
  ),
};

const renderAuditLog = () => {
  const environment = createMockEnvironment();
  const requests: any[] = [];
  const respond = () =>
    act(() => {
      const operation = environment.mock.getMostRecentOperation();
      const variables = operation.request.variables as any;
      requests.push(variables);
      const page = (type: keyof typeof RECORDS) => ({
        totalCount: RECORDS[type].length,
        items: RECORDS[type].slice(0, variables.limit).map((createdAt) => ({
          __typename: 'AuditLog',
          id: `${type}-${createdAt}`,
          createdAt,
          triggeredBy: null,
        })),
      });
      environment.mock.resolve(operation, {
        data: {
          deploymentLogs: page('deployment'),
          modelDeploymentLogs: page('model_deployment'),
        },
      });
    });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <ModelDeploymentAuditLog
          deploymentId="deployment-id"
          targetScope={{}}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return { requests, respond };
};

const shownTimes = () =>
  screen.queryAllByRole('listitem').map((item) => item.textContent);

describe('ModelDeploymentAuditLog', () => {
  it('pages through both entity types without repeating or skipping a record', async () => {
    const { requests, respond } = renderAuditLog();
    await respond();
    const seen = shownTimes();
    expect(screen.getByRole('status')).toHaveTextContent('total 25 page 1');

    for (const _page of [2, 3]) {
      fireEvent.click(screen.getByText('next'));
      await respond();
      seen.push(...shownTimes());
    }

    expect(seen).toEqual(ALL);
    expect(requests.map((variables) => variables.limit)).toEqual([10, 20, 30]);
    expect(requests[0].target.entity.type).toBe('deployment');
    expect(requests[0].modelTarget.entity.type).toBe('model_deployment');
  });

  it('applies the filter to both reads, each without the other type', async () => {
    const { requests, respond } = renderAuditLog();
    await respond();

    fireEvent.click(screen.getByText('filter'));
    await respond();

    const userFilter = { actionName: { contains: 'terminate' } };
    expect(requests[1].filter).toEqual({
      AND: [userFilter, { entityType: { notEquals: 'model_deployment' } }],
    });
    expect(requests[1].modelFilter).toEqual({
      AND: [userFilter, { entityType: { notEquals: 'deployment' } }],
    });
  });

  it.each(['refresh', 'next', 'filter'])(
    'keeps the rows and shows loading until the response of a %s',
    async (action) => {
      const { requests, respond } = renderAuditLog();
      await respond();
      const before = shownTimes();

      await act(async () => {
        fireEvent.click(screen.getByText(action));
      });

      expect(screen.getByText('loading')).toBeInTheDocument();
      expect(shownTimes()).toEqual(before);

      await respond();

      expect(screen.queryByText('loading')).not.toBeInTheDocument();
      expect(requests).toHaveLength(2);
    },
  );
});
