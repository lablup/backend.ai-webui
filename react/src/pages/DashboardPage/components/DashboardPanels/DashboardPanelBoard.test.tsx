/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DashboardPageQueryRefs,
  PanelDefinition,
} from '../../../../components/DashboardPanels/types';
import { dashboardEditModeAtom } from '../../../../components/dashboardEditModeAtom';
import type { DashboardEditSiderProps } from './DashboardEditSider';
import DashboardPanelBoard from './DashboardPanelBoard';
import type { UseDashboardBoardResult } from './useDashboardBoard';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { ErrorBoundary } from 'react-error-boundary';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string, options?: { name?: string }) =>
        options?.name ? `${key} ${options.name}` : key,
    }),
  };
});

const SETTINGS_PANEL_ID = 'sessions-created';

const boardState = vi.hoisted(() => ({ settings: ['range'] }));

// The board's data and layout are not under test: only the settings entry point is.
vi.mock('./useDashboardBoard', () => ({
  useDashboardBoard: () =>
    ({
      boardItems: [],
      onLayoutChange: () => {},
      catalogEntries: [],
      activeKeys: new Set<string>(),
      deniedKeys: new Set<string>(),
      setPanelsActive: () => {},
      customPanels: [],
      availableResources: [],
      gridEnabled: false,
      addCustomPanel: () => {},
      updateCustomPanel: () => {},
      removePanel: () => {},
      resetLayout: () => {},
      settingsTargetOf: (id: string) =>
        id === SETTINGS_PANEL_ID
          ? {
              title: 'Sessions Created',
              definition: {
                kind: 'preset',
                settings: boardState.settings,
              } as unknown as PanelDefinition,
            }
          : null,
      updatePanelSettings: () => true,
      boards: { activeBoard: { id: 'board-1' } },
      assistantCards: [],
      assistantPanels: [],
      savedAssistantCards: [],
      savedAssistantPanels: [],
      blockedByPreview: () => false,
      applyAssistantActions: () => {},
    }) as unknown as UseDashboardBoardResult,
}));

vi.mock(
  '../../../../components/DashboardPanels/useDashboardFilters',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../../../components/DashboardPanels/useDashboardFilters')
      >();
    return {
      ...actual,
      useDashboardFilters: () => ({
        page: 'project',
        scope: { kind: 'mine', projectId: 'p-url' },
        refresh: 'off',
        setRefresh: () => {},
        project: null,
        currentProjectId: null,
      }),
    };
  },
);

// The real provider suspends on the manager; the marker shows when the lookup is mounted.
vi.mock(
  '../../../../components/DashboardPanels/DashboardResourceGroups',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../../../components/DashboardPanels/DashboardResourceGroups')
      >();
    return {
      ...actual,
      DashboardResourceGroupsProvider: ({
        fetchKey,
        children,
      }: {
        fetchKey?: string;
        children: React.ReactNode;
      }) => (
        <div data-testid="resource-groups-lookup" data-fetch-key={fetchKey}>
          <actual.DashboardResourceGroupsContext
            value={{
              names: ['g1'],
              isComplete: true,
              defaultResourceGroup: 'g1',
              offeredSlots: null,
              scope: { project: [{ value: 'p-url' }] },
              filter: undefined,
            }}
          >
            {children}
          </actual.DashboardResourceGroupsContext>
        </div>
      ),
    };
  },
);

vi.mock('./DashboardEditSider', () => ({
  default: ({ onRequestSettings }: DashboardEditSiderProps) => (
    <button type="button" onClick={() => onRequestSettings(SETTINGS_PANEL_ID)}>
      open settings
    </button>
  ),
}));

vi.mock('./DashboardFilterBar', () => ({ default: () => null }));

vi.mock(
  '../../../../components/DashboardPanels/DashboardRefreshContext',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../../../components/DashboardPanels/DashboardRefreshContext')
      >();
    return { ...actual, useBoardItemVisibility: () => {} };
  },
);

vi.mock('./useResetOnLeavingPath', () => ({
  useResetOnLeavingPath: () => {},
}));

vi.mock('backend.ai-ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('backend.ai-ui')>();
  const { useState } = await import('react');
  return {
    ...actual,
    // The real select queries the manager; this stub fails like a load that throws.
    BAIScopedResourceGroupSelect: () => {
      const [hasFailed, setHasFailed] = useState(false);
      if (hasFailed) throw new Error('load failed');
      return (
        <button type="button" onClick={() => setHasFailed(true)}>
          fail the picker
        </button>
      );
    },
    BAIBoard: () => null,
    BAIOverlayScrollbar: () => null,
    useWebMCPTool: () => {},
  };
});

const renderBoardInEditMode = () => {
  const store = createStore();
  store.set(dashboardEditModeAtom, true);
  return render(
    <NuqsTestingAdapter>
      <Provider store={store}>
        {/* Stands in for the layout's boundary around the page. */}
        <ErrorBoundary fallback={<p>page boundary</p>}>
          <DashboardPanelBoard
            page="project"
            project={null}
            catalog={[]}
            isRefetching={false}
            queryRefs={{} as DashboardPageQueryRefs}
          />
        </ErrorBoundary>
      </Provider>
    </NuqsTestingAdapter>,
  );
};

describe('DashboardPanelBoard card settings', () => {
  afterEach(() => {
    boardState.settings = ['range'];
    vi.restoreAllMocks();
  });

  it('opens the default card settings modal from the edit sider', async () => {
    const user = userEvent.setup();
    renderBoardInEditMode();
    expect(
      screen.queryByRole('dialog', { hidden: true }),
    ).not.toBeInTheDocument();
    // A closed modal must not load the resource-group lookup.
    expect(
      screen.queryByTestId('resource-groups-lookup'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'open settings' }));

    expect(
      await screen.findByRole('dialog', { name: /Sessions Created/ }),
    ).toBeVisible();
    expect(screen.getByTestId('resource-groups-lookup')).toBeInTheDocument();
  });

  it('unmounts the modal and its lookup after it closes', async () => {
    const user = userEvent.setup();
    renderBoardInEditMode();
    await user.click(screen.getByRole('button', { name: 'open settings' }));
    await screen.findByRole('dialog');

    await user.click(screen.getByRole('button', { name: /button\.Cancel/ }));

    // `hidden: true` also matches a closed modal that is still mounted.
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { hidden: true }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.queryByTestId('resource-groups-lookup'),
    ).not.toBeInTheDocument();
  });

  it('gives the lookup a new fetch key on each open', async () => {
    const user = userEvent.setup();
    renderBoardInEditMode();
    const openAndReadFetchKey = async () => {
      await user.click(screen.getByRole('button', { name: 'open settings' }));
      await screen.findByRole('dialog');
      return screen.getByTestId('resource-groups-lookup').dataset.fetchKey;
    };

    const firstKey = await openAndReadFetchKey();
    await user.click(screen.getByRole('button', { name: /button\.Cancel/ }));
    await waitFor(() =>
      expect(
        screen.queryByTestId('resource-groups-lookup'),
      ).not.toBeInTheDocument(),
    );
    const secondKey = await openAndReadFetchKey();

    expect(firstKey).toBeTruthy();
    expect(secondKey).toBeTruthy();
    expect(secondKey).not.toBe(firstKey);
  });

  it('lets a picker failure in the modal reach the page boundary', async () => {
    boardState.settings = ['resourceGroup'];
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    renderBoardInEditMode();
    await user.click(screen.getByRole('button', { name: 'open settings' }));

    await user.click(
      await screen.findByRole('button', { name: 'fail the picker' }),
    );

    expect(await screen.findByText('page boundary')).toBeInTheDocument();
  });
});
