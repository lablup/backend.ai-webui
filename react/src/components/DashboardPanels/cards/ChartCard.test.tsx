/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DashboardPanelContent from '../DashboardPanelContent';
import { chartCard } from './ChartCard';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ email: 'user@example.com' }],
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-0000', name: 'default' }),
}));

vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentResourceGroupValue: () => 'default',
  useCurrentProjectValue: () => ({ id: 'project-0000', name: 'default' }),
}));

const SessionsCreatedCard = chartCard(
  'session',
  { type: 'line' },
  'dashboard.card.SessionsCreated',
);

describe('chartCard', () => {
  it('keeps a failed request inside the card', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const environment = createMockEnvironment();
    const panel = {
      id: 'sessionsCreated',
      key: 'sessionsCreated',
      columnSpan: 4,
      rowSpan: 3,
    };
    const router = createMemoryRouter([
      {
        path: '/',
        element: (
          <Suspense fallback="page is loading">
            <DashboardPanelContent panel={panel} isPageRefetching={false}>
              {(state) => (
                <SessionsCreatedCard
                  panel={panel}
                  queryRefs={{}}
                  onChangeFilter={() => {}}
                  onChangeSettings={() => {}}
                  {...state}
                />
              )}
            </DashboardPanelContent>
            <p>another card</p>
          </Suspense>
        ),
      },
    ]);
    render(
      <RelayEnvironmentProvider environment={environment}>
        <RouterProvider router={router} />
      </RelayEnvironmentProvider>,
    );
    await act(async () => {
      environment.mock.rejectMostRecentOperation(new Error('502'));
    });

    expect(screen.getByText('another card')).toBeTruthy();
    expect(screen.getByText('dashboard.card.SessionsCreated')).toBeTruthy();
    expect(
      document.querySelector('[data-bai-board-item-status="error"]'),
    ).not.toBeNull();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
