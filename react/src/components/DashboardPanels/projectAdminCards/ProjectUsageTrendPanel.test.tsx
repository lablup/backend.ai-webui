/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import {
  DeniedPanelsContext,
  PanelPermissionContext,
} from '../panelPermission';
import ProjectUsageTrendPanel from './ProjectUsageTrendPanel';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));

// The title's link button needs the app's data router.
vi.mock('../PanelDetailLinkButton', () => ({ default: () => null }));

const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

const renderCard = () => {
  const reportDenied = vi.fn();
  const environment = createMockEnvironment();
  const queryClient = new QueryClient();
  const card = (projectId: string, fetchKey: string) => (
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <DeniedPanelsContext value={reportDenied}>
          <PanelPermissionContext
            value={{ panelId: 'projectUsageTrend', noticeKey: null }}
          >
            <ProjectUsageTrendPanel
              {...({
                scope: {
                  kind: 'projects',
                  projectIds: [projectId],
                  domain: { id: 'domain-1', name: 'default' },
                },
                fetchKey,
              } as unknown as React.ComponentProps<
                typeof ProjectUsageTrendPanel
              >)}
            />
          </PanelPermissionContext>
        </DeniedPanelsContext>
      </RelayEnvironmentProvider>
    </QueryClientProvider>
  );
  const view = render(card('project-a', 'first'));
  const pending = (name: string) =>
    environment.mock
      .getAllOperations()
      .filter((operation) => operation.request.node.params.name === name);
  const answer = (name: string, data: Record<string, unknown>) =>
    act(async () => {
      environment.mock.resolve(pending(name)[0], { data });
      await tick();
    });
  return {
    environment,
    reportDenied,
    pending,
    answerPreset: () =>
      answer('ScopedUsageTrendPresetQuery', {
        publicMetricPresets: {
          items: [{ queryTemplate: 'sum(backendai_container_utilization)' }],
        },
      }),
    answerMetrics: (result: Array<unknown> = []) =>
      answer('ScopedUsageTrendQuery', { scopedSessionMetric: { result } }),
    refuseMetrics: (code: string) =>
      act(async () => {
        environment.mock.resolve(pending('ScopedUsageTrendQuery')[0], {
          data: null,
          errors: [
            {
              message: code,
              path: ['scopedSessionMetric'],
              extensions: { code },
            },
          ],
        } as any);
        await tick();
      }),
    scopeRead: () =>
      pending('ScopedUsageTrendQuery')[0].request.variables.scope,
    rerender: async (projectId: string, fetchKey: string) => {
      await act(async () => {
        view.rerender(card(projectId, fetchKey));
        await tick();
      });
    },
  };
};

describe('ProjectUsageTrendPanel', () => {
  it('reads the sessions of the project, and of the next one after a switch', async () => {
    const card = renderCard();
    await card.answerPreset();
    expect(card.scopeRead()).toEqual({ projectId: 'project-a' });
    await card.answerMetrics();
    expect(
      screen.getByText('session.usageTrend.NoMetricsYet'),
    ).toBeInTheDocument();

    await card.rerender('project-b', 'first');
    expect(card.scopeRead()).toEqual({ projectId: 'project-b' });
  });

  it('recovers on the next refresh from a failed first read', async () => {
    const card = renderCard();
    await card.answerPreset();
    await act(async () => {
      card.environment.mock.reject(
        card.pending('ScopedUsageTrendQuery')[0],
        new Error('network'),
      );
      await tick();
    });
    expect(
      screen.getByText('comp:BAIBoardItemErrorBoundary.UnexpectedError'),
    ).toBeInTheDocument();

    await card.rerender('project-a', 'second');
    if (card.pending('ScopedUsageTrendPresetQuery').length > 0)
      await card.answerPreset();
    await card.answerMetrics();

    expect(
      screen.getByText('session.usageTrend.NoMetricsYet'),
    ).toBeInTheDocument();
  });

  it('reports a refused read to the board, and draws it once granted', async () => {
    const card = renderCard();
    await card.answerPreset();
    await card.refuseMetrics('session_read_forbidden');
    expect(card.reportDenied).toHaveBeenCalledWith(
      'projectUsageTrend',
      'session_read_forbidden',
    );
    expect(
      screen.queryByText('session.usageTrend.NoPermission'),
    ).not.toBeInTheDocument();

    await card.rerender('project-a', 'second');
    if (card.pending('ScopedUsageTrendPresetQuery').length > 0)
      await card.answerPreset();
    await card.answerMetrics([
      {
        metric: [
          { key: 'container_metric_name', value: 'cpu_util' },
          { key: 'value_type', value: 'current' },
        ],
        values: [{ timestamp: 1000, value: '1000' }],
      },
    ]);

    expect(
      screen.getByText('session.usageTrend.CpuCoresUsed'),
    ).toBeInTheDocument();
  });
});
