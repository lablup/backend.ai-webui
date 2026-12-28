/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import NodeGpuUtilizationPanelResultQueryNode, {
  type NodeGpuUtilizationPanelResultQuery,
} from '../../__generated__/NodeGpuUtilizationPanelResultQuery.graphql';
import DashboardPanelContent from './DashboardPanelContent';
import {
  DashboardRefreshProvider,
  forgetShownRange,
  panelRefreshId,
  useDashboardIsRefreshing,
  useDashboardLastRefreshAt,
} from './DashboardRefreshContext';
import { DashboardResourceGroupsContext } from './DashboardResourceGroups';
import { useRangeQuery } from './lastRange';
import { DeniedPanelsContext, PermissionDeniedError } from './panelPermission';
import { effectivePanelSettings } from './panelSettingOverrides';
import type { PanelDefinition, PersistedPanelV2 } from './types';
import { act, render, screen } from '@testing-library/react';
import { Suspense, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { RelayEnvironmentProvider } from 'react-relay';
import type { PayloadError, RecordSource } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

// The header's resource group; a dashboard card must never read it.
vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentResourceGroupValue: () => 'header-rg',
  useCurrentProjectValue: () => ({ id: 'header-project', name: 'header' }),
}));

const Denied: React.FC = () => {
  throw new PermissionDeniedError('permission_access_forbidden');
};

const definition: Pick<PanelDefinition, 'settings'> = {
  settings: ['resourceGroup', 'range'],
};

const renderCard = (panel: PersistedPanelV2, isUserPanel = false) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const report = vi.fn();
  render(
    <RelayEnvironmentProvider environment={createMockEnvironment()}>
      <DeniedPanelsContext value={report}>
        <DashboardPanelContent
          panel={panel}
          isPageRefetching={false}
          isUserPanel={isUserPanel}
        >
          {() => <Denied />}
        </DashboardPanelContent>
      </DeniedPanelsContext>
    </RelayEnvironmentProvider>,
  );
  return report;
};

const panel: PersistedPanelV2 = {
  id: 'sessionStatus',
  key: 'sessionStatus',
  columnSpan: 4,
  rowSpan: 3,
};

describe('a denied card in DashboardPanelContent', () => {
  it('is reported for hiding when nothing narrows it', () => {
    const report = renderCard(panel);
    expect(report).toHaveBeenCalledWith(
      'sessionStatus',
      'permission_access_forbidden',
    );
    expect(screen.queryByTestId('dashboard-card-permission-notice')).toBeNull();
  });

  it('shows a notice instead while a header pick narrows its resource group', () => {
    const report = renderCard({
      ...panel,
      settings: effectivePanelSettings(
        undefined,
        { resourceGroups: ['gpu'] },
        definition,
      ),
    });
    expect(report).not.toHaveBeenCalled();
    expect(
      screen.getByText('dashboard.permission.NoPermissionForResourceGroup'),
    ).toBeTruthy();
  });

  it('shows a notice instead while a saved range narrows it', () => {
    const report = renderCard({ ...panel, settings: { range: 'now-7d' } });
    expect(report).not.toHaveBeenCalled();
    expect(
      screen.getByText('dashboard.permission.NoPermissionForScope'),
    ).toBeTruthy();
  });

  it('shows a notice on a user-made panel', () => {
    const report = renderCard({ ...panel, id: 'preset-1' }, true);
    expect(report).not.toHaveBeenCalled();
    expect(
      screen.getByText('dashboard.permission.NoPermissionToView'),
    ).toBeTruthy();
  });
});

describe("a card's resource group in DashboardPanelContent", () => {
  const allowed = {
    names: ['cuda-ent', 'default'],
    isComplete: true,
    defaultResourceGroup: 'cuda-ent',
    offeredSlots: null,
    scope: { project: [{ value: 'p-url' }] },
    filter: undefined,
  };

  const resourceGroupOf = (settings: PersistedPanelV2['settings']) => {
    let read: string | null = 'unread';
    render(
      <RelayEnvironmentProvider environment={createMockEnvironment()}>
        <DashboardResourceGroupsContext value={allowed}>
          <DashboardPanelContent
            panel={{ ...panel, settings }}
            isPageRefetching={false}
          >
            {({ vars }) => {
              read = vars.resourceGroup;
              return null;
            }}
          </DashboardPanelContent>
        </DashboardResourceGroupsContext>
      </RelayEnvironmentProvider>,
    );
    return read;
  };

  it("reads the page project's first allowed group without a setting, not the header's", () => {
    expect(resourceGroupOf(undefined)).toBe('cuda-ent');
  });

  it('reads a saved or picked group the project may use', () => {
    expect(resourceGroupOf({ resourceGroups: ['default'] })).toBe('default');
    expect(
      resourceGroupOf(
        effectivePanelSettings(
          { resourceGroups: ['cuda-ent'] },
          { resourceGroups: ['default'] },
          definition,
        ),
      ),
    ).toBe('default');
  });

  it('falls back to the default for a group the project can no longer use', () => {
    expect(resourceGroupOf({ resourceGroups: ['header-rg'] })).toBe('cuda-ent');
  });
});

describe('a card opened again', () => {
  const OPENED = new Date('2026-12-24T09:00:00Z').getTime();
  const REOPENED = OPENED + 60 * 60_000;

  const Usage: React.FC<{ end: string; fetchKey: string; id?: string }> = ({
    end,
    fetchKey,
    id = 'preset',
  }) => {
    const data = useRangeQuery<NodeGpuUtilizationPanelResultQuery>(
      NodeGpuUtilizationPanelResultQueryNode,
      { id, timeRange: { start: '', end, step: '1m' } },
      { fetchKey },
    );
    const result = data.prometheusQueryPresetResult;
    if (!result.ok) throw new Error('field error');
    return <output>{result.value?.result[0]?.values[0]?.value}</output>;
  };

  /** What the dashboard's refresh button shows. */
  const button = { isRefreshing: false, lastRefreshAt: 0 };
  const RefreshButton: React.FC = () => {
    const isRefreshing = useDashboardIsRefreshing();
    const lastRefreshAt = useDashboardLastRefreshAt() ?? 0;
    useEffect(() => {
      Object.assign(button, { isRefreshing, lastRefreshAt });
    }, [isRefreshing, lastRefreshAt]);
    return null;
  };

  const environment = createMockEnvironment();
  const card = (settings?: PersistedPanelV2['settings']) => (
    <RelayEnvironmentProvider environment={environment}>
      <DashboardRefreshProvider>
        <RefreshButton />
        <DashboardPanelContent
          panel={{ ...panel, settings }}
          isPageRefetching={false}
        >
          {({ vars, fetchKey }) => (
            <ErrorBoundary fallback="error">
              <Suspense fallback="loading">
                <Usage end={vars.timeRange.before} fetchKey={fetchKey} />
              </Suspense>
            </ErrorBoundary>
          )}
        </DashboardPanelContent>
      </DashboardRefreshProvider>
    </RelayEnvironmentProvider>
  );
  const open = (settings?: PersistedPanelV2['settings']) =>
    render(card(settings));
  /** A card that suspends through `use` needs the render itself inside an awaited act. */
  const openInAct = async () => {
    let view!: ReturnType<typeof open>;
    await act(async () => {
      view = open();
    });
    return view;
  };
  const requestedEnds = () =>
    environment.mock
      .getAllOperations()
      .map((operation) => operation.request.variables.timeRange.end);
  const answer = (value: string) =>
    act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: {
          prometheusQueryPresetResult: {
            status: 'success',
            result: [{ metric: [], values: [{ timestamp: 0, value }] }],
          },
        },
      });
    });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(OPENED);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows its last result while it requests only the current range', async () => {
    const first = open();
    expect(first.container.textContent).toBe('loading');
    await answer('10');
    first.unmount();

    vi.setSystemTime(REOPENED);
    const again = open();
    await act(async () => {});
    expect(again.container.textContent).toBe('10');
    expect(button).toEqual({ isRefreshing: true, lastRefreshAt: OPENED });
    // React renders the pending card again whenever anything near it changes.
    vi.setSystemTime(REOPENED + 5_000);
    await act(async () => again.rerender(card()));
    expect(requestedEnds()).toEqual([new Date(REOPENED).toISOString()]);
    await answer('20');
    expect(again.container.textContent).toBe('20');
    expect(button).toEqual({ isRefreshing: false, lastRefreshAt: REOPENED });
    again.unmount();
  });

  it('does not keep its last result when the request for the current range fails', async () => {
    vi.setSystemTime(REOPENED + 30_000);
    const view = open();
    await act(async () => {});
    expect(view.container.textContent).toBe('20');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => {
      environment.mock.rejectMostRecentOperation(new Error('502'));
    });
    expect(view.container.textContent).toBe('error');
    expect(button.isRefreshing).toBe(false);
    view.unmount();
  });

  it('requests only the current range after a visit whose request failed', async () => {
    vi.setSystemTime(REOPENED + 40_000);
    const view = open();
    expect(view.container.textContent).toBe('loading');
    await act(async () => {});
    expect(requestedEnds()).toEqual([
      new Date(REOPENED + 40_000).toISOString(),
    ]);
    await answer('30');
    expect(view.container.textContent).toBe('30');
    view.unmount();
  });

  it('requests only the current range when its last result has left the store', async () => {
    (environment.getStore().getSource() as RecordSource).clear();
    vi.setSystemTime(REOPENED + 45_000);
    const view = await openInAct();
    expect(view.container.textContent).toBe('loading');
    expect(requestedEnds()).toEqual([
      new Date(REOPENED + 45_000).toISOString(),
    ]);
    await act(async () => {
      environment.mock.resolveMostRecentOperation({
        data: { prometheusQueryPresetResult: null },
        errors: [
          {
            message: 'Prometheus is down',
            path: ['prometheusQueryPresetResult'],
          } as unknown as PayloadError,
        ],
      });
    });
    expect(view.container.textContent).toBe('error');
    view.unmount();
  });

  it('does not show a field error of its last visit again', async () => {
    vi.setSystemTime(REOPENED + 50_000);
    const view = await openInAct();
    expect(view.container.textContent).toBe('loading');
    expect(requestedEnds()).toEqual([
      new Date(REOPENED + 50_000).toISOString(),
    ]);
    await answer('40');
    expect(view.container.textContent).toBe('40');
    view.unmount();
  });

  it('starts with the current range when its settings changed', async () => {
    vi.setSystemTime(REOPENED + 60_000);
    const view = open({ range: 'now-7d' });
    expect(view.container.textContent).toBe('loading');
    expect(requestedEnds()).toEqual([
      new Date(REOPENED + 60_000).toISOString(),
    ]);
  });

  describe('beside another card', () => {
    const other = createMockEnvironment();
    // The latest one: a request the first visit left unanswered is still listed.
    const latest = (id: string) =>
      other.mock
        .getAllOperations()
        .filter(({ request }) => request.variables.id === id)
        .at(-1)!;
    const answerOf = (id: string, value: string) =>
      act(async () => {
        other.mock.resolve(latest(id), {
          data: {
            prometheusQueryPresetResult: {
              status: 'success',
              result: [{ metric: [], values: [{ timestamp: 0, value }] }],
            },
          },
        });
      });
    const cardOf = (panelId: string, queryIds: Array<string>) => (
      <ErrorBoundary
        fallback="error"
        onError={() => forgetShownRange(other, panelRefreshId(panelId))}
      >
        <DashboardPanelContent
          panel={{ ...panel, id: panelId }}
          isPageRefetching={false}
        >
          {({ vars, fetchKey }) =>
            queryIds.map((id, index) => (
              <Suspense key={index} fallback={`(${id})`}>
                <Usage
                  id={id}
                  end={vars.timeRange.before}
                  fetchKey={fetchKey}
                />
              </Suspense>
            ))
          }
        </DashboardPanelContent>
      </ErrorBoundary>
    );
    const boardOf = (log: Array<string>, slow: Array<string>) => (
      <RelayEnvironmentProvider environment={other}>
        <DashboardRefreshProvider>
          <div data-testid="log">{cardOf('log', log)}</div>
          <div data-testid="slow">{cardOf('slow', slow)}</div>
        </DashboardRefreshProvider>
      </RelayEnvironmentProvider>
    );
    const openBoth = async () => {
      let view!: ReturnType<typeof render>;
      await act(async () => {
        view = render(boardOf(['counts', 'list'], ['usage']));
      });
      return view;
    };

    it('shows a query that has no last result as soon as it answers', async () => {
      const first = await openBoth();
      await answerOf('counts', '1');
      await answerOf('usage', '2');
      first.unmount();

      vi.setSystemTime(REOPENED);
      const again = await openBoth();
      expect(again.getByTestId('slow').textContent).toBe('2');
      await answerOf('list', '3');
      expect(again.getByTestId('log').textContent).toContain('3');
      expect(again.getByTestId('slow').textContent).toBe('2');
      await answerOf('counts', '4');
      expect(again.getByTestId('log').textContent).toBe('43');
      await answerOf('usage', '5');
      expect(again.getByTestId('slow').textContent).toBe('5');
      again.unmount();
    });

    it('requests only the current range when a query changes while the last result shows', async () => {
      vi.setSystemTime(REOPENED + 5_000);
      const view = await openBoth();
      expect(view.getByTestId('log').textContent).toBe('43');
      await act(async () =>
        view.rerender(boardOf(['counts', 'nextPage'], ['usage'])),
      );
      expect(latest('nextPage').request.variables.timeRange.end).toBe(
        new Date(REOPENED + 5_000).toISOString(),
      );
      await answerOf('nextPage', '8');
      expect(view.getByTestId('log').textContent).toContain('8');
      await answerOf('counts', '4');
      await answerOf('usage', '5');
      view.unmount();
    });

    it('does not bring back a result once a failure has unmounted its card', async () => {
      vi.setSystemTime(REOPENED + 10_000);
      const first = await openBoth();
      expect(first.getByTestId('slow').textContent).toBe('5');
      await answerOf('counts', '6');
      await answerOf('list', '7');
      vi.spyOn(console, 'error').mockImplementation(() => {});
      await act(async () => {
        other.mock.reject(latest('usage'), new Error('502'));
      });
      expect(first.getByTestId('slow').textContent).toBe('error');
      first.unmount();

      vi.setSystemTime(REOPENED + 20_000);
      const again = await openBoth();
      expect(again.getByTestId('log').textContent).toBe('67');
      expect(again.getByTestId('slow').textContent).toBe('(usage)');
      await answerOf('usage', '8');
      await answerOf('counts', '6');
      await answerOf('list', '7');
      again.unmount();
    });

    it('keeps a last result on screen when a store update makes it stale', async () => {
      vi.setSystemTime(REOPENED + 30_000);
      const view = await openBoth();
      expect(view.getByTestId('log').textContent).toBe('67');
      await act(async () =>
        other.commitUpdate((store) => {
          store.getRoot().invalidateRecord();
          store.getRoot().setValue('changed', 'unrelated');
        }),
      );
      await act(async () =>
        view.rerender(boardOf(['counts', 'list'], ['usage'])),
      );
      expect(view.getByTestId('log').textContent).toBe('67');
      view.unmount();
    });
  });
});
