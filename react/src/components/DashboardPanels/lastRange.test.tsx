/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import { LastRangeContext } from './lastRange';
import { PANEL_CATALOG } from './panelCatalog';
import { panelRegistry } from './panelRegistry';
import { resourceKeys } from './resourceRegistry';
import { rangeToDateTimeFilter } from './timeRange';
import type { DashboardScope, PanelPage } from './types';
import { DashboardFilterContext } from './useDashboardFilters';
import { act, render } from '@testing-library/react';
import { Suspense, useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ email: 'user@example.com', uuid: 'user-0000' }],
}));

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useCurrentDomain: () => ({ id: 'domain-0000', name: 'default' }),
  useSuspendedBackendaiClient: () => ({ user_uuid: 'user-0000' }),
}));

vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentResourceGroupValue: () => 'default',
  useCurrentProjectValue: () => ({ id: 'project-0000', name: 'default' }),
}));

const NOW = new Date('2026-12-24T09:00:00Z').getTime();
const DOMAIN = { id: 'domain-0000', name: 'default' };
const SCOPES: Record<PanelPage, DashboardScope> = {
  project: { kind: 'mine', projectId: 'project-0000' },
  projectAdmin: {
    kind: 'projects',
    projectIds: ['project-0000'],
    domain: DOMAIN,
  },
  admin: { kind: 'projects', projectIds: 'all', domain: DOMAIN },
};

// The cards that call `useRangeQuery`: the ones with a range, the chart cards and the resource card.
const rangeCards = PANEL_CATALOG.flatMap(
  ({ key, kind, Component, page, settings }) =>
    kind === 'custom' &&
    Component &&
    (settings?.includes('range') ||
      ['foldersByUsageMode', 'myTotalResource'].includes(key))
      ? page.map((name) => [key, name, Component] as const)
      : [],
);
const userPanels = (['resourceTable', 'resourceChart'] as const).flatMap(
  (type) => resourceKeys.map((resourceType) => [type, resourceType] as const),
);

/** Opens a card on a last range whose results are gone, then moves it to the current one. */
const openWithoutLastResult = async (card: React.ReactNode) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const environment = createMockEnvironment();
  let setIsLastRange!: (isLastRange: boolean) => void;
  const Card = () => {
    const [isLastRange, set] = useState(true);
    setIsLastRange = set;
    return (
      <LastRangeContext value={{ isLastRange, wasShown: () => false }}>
        {card}
      </LastRangeContext>
    );
  };
  const router = createMemoryRouter([
    {
      path: '/',
      element: (
        <Suspense fallback="the whole card is suspended">
          <Card />
        </Suspense>
      ),
    },
  ]);
  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(
      <RelayEnvironmentProvider environment={environment}>
        <RouterProvider router={router} />
      </RelayEnvironmentProvider>,
    );
  });
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  const onLastRange = view.container.textContent;
  await act(async () => setIsLastRange(false));
  return { onLastRange, requests: environment.mock.getAllOperations().length };
};

// The card's effect moves it to the current range, so a query that suspends past the card never ends.
describe('a card whose last result is gone', () => {
  it.each(rangeCards)(
    '%s on the %s page suspends inside the card and requests the current range',
    async (key, page, Component) => {
      const { onLastRange, requests } = await openWithoutLastResult(
        <Component
          panel={{ id: key, key, columnSpan: 4, rowSpan: 3 }}
          scope={SCOPES[page]}
          vars={{
            range: 'now-24h',
            timeRange: rangeToDateTimeFilter('now-24h', NOW),
            refreshedAt: NOW,
            currentProjectId: 'project-0000',
            resourceGroup: 'default',
          }}
          fetchKey="0"
          manualFetchKey="0"
          isRefetching={false}
          queryRefs={{}}
          onRefresh={() => {}}
        />,
      );
      expect(onLastRange).not.toContain('the whole card is suspended');
      expect(requests).toBeGreaterThan(0);
    },
  );

  it.each(userPanels)(
    'a %s panel of %s suspends inside the card and requests the current range',
    async (type, resourceType) => {
      const Panel = panelRegistry[type];
      const { onLastRange, requests } = await openWithoutLastResult(
        <DashboardFilterContext
          value={{
            scope: SCOPES.project,
            project: null,
            currentProjectId: 'project-0000',
          }}
        >
          <Panel
            descriptor={{ resourceType, range: 'now-24h' }}
            fetchKey="0"
            refreshedAt={NOW}
            panelId="panel"
          />
        </DashboardFilterContext>,
      );
      expect(onLastRange).not.toContain('the whole card is suspended');
      expect(requests).toBeGreaterThan(0);
    },
  );
});
