/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DashboardPanelContent from '../DashboardPanelContent';
import MyTotalResourcePanel from './MyTotalResourcePanel';
import { act, render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));

vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'user-0000' }],
}));

vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentResourceGroupValue: () => 'default',
  useCurrentProjectValue: () => ({ id: 'project-0000', name: 'default' }),
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIResourceSlots: () => ({ mergedResourceSlots: {} }),
  ResourceStatistics: ({
    resourceData,
  }: {
    resourceData: { cpu: { used: { current: number } } | null };
  }) => <output>{resourceData.cpu?.used.current ?? 'no data'}</output>,
}));

const panel = {
  id: 'myTotalResource',
  key: 'myTotalResource',
  columnSpan: 2,
  rowSpan: 3,
};

describe('MyTotalResourcePanel opened again', () => {
  const environment = createMockEnvironment();
  const open = () => {
    const router = createMemoryRouter([
      {
        path: '/',
        element: (
          <DashboardPanelContent panel={panel} isPageRefetching={false}>
            {(state) => (
              <MyTotalResourcePanel
                {...state}
                panel={panel}
                scope={{ kind: 'mine', projectId: 'project-0000' }}
                queryRefs={{}}
              />
            )}
          </DashboardPanelContent>
        ),
      },
    ]);
    return render(
      <RelayEnvironmentProvider environment={environment}>
        <RouterProvider router={router} />
      </RelayEnvironmentProvider>,
    );
  };
  const pending = (name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.operation.name === name);
  const answer = (used: string) =>
    act(async () => {
      pending('MyResourceQuery').forEach((operation) =>
        environment.mock.resolve(operation, {
          data: {
            myUserResourceAllocationV2: {
              user: {
                used: [{ resourceType: 'cpu', quantity: used }],
                assignable: [],
              },
            },
            projectResourceAllocationV2: null,
            scopedResourceGroups: { edges: [] },
          },
        }),
      );
    });

  it('shows the last numbers, then the current ones', async () => {
    const first = open();
    expect(pending('MyResourceQuery')).toHaveLength(1);
    await answer('3');
    await act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: { container_utilization_metric_metadata: { metric_names: [] } },
      });
    });
    expect(screen.getByRole('status').textContent).toBe('3');
    first.unmount();

    const again = open();
    await act(async () => {});
    expect(screen.getByRole('status').textContent).toBe('3');
    expect(pending('MyResourceQuery')).toHaveLength(1);
    await answer('5');
    expect(screen.getByRole('status').textContent).toBe('5');
    again.unmount();
  });

  it('does not keep the last numbers when the request for new ones fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    open();
    await act(async () => {});
    expect(screen.getByRole('status').textContent).toBe('5');
    for (let i = 0; i < 3 && pending('MyResourceQuery').length; i++) {
      await act(async () => {
        environment.mock.rejectMostRecentOperation(new Error('502'));
      });
    }
    expect(pending('MyResourceQuery')).toHaveLength(0);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
