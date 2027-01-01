/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import DeploymentUsageTrendCard from './DeploymentUsageTrendCard';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: {} }),
}));

const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('DeploymentUsageTrendCard', () => {
  it('recovers on refresh from a failed first read', async () => {
    const environment = createMockEnvironment();
    const deploymentId = '22222222-2222-4222-8222-222222222222';
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <DeploymentUsageTrendCard deploymentId={deploymentId} />
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    const pending = (name: string) =>
      environment.mock
        .getAllOperations()
        .filter((operation) => operation.request.node.params.name === name);
    const answer = (name: string, data: Record<string, unknown>) =>
      act(async () => {
        environment.mock.resolve(pending(name)[0], { data });
        await tick();
      });
    const answerPreset = () =>
      answer('ScopedUsageTrendPresetQuery', {
        publicMetricPresets: {
          items: [{ queryTemplate: 'sum(backendai_container_utilization)' }],
        },
      });

    await answerPreset();
    expect(pending('ScopedUsageTrendQuery')[0].request.variables.scope).toEqual(
      {
        deploymentId,
      },
    );
    await act(async () => {
      environment.mock.reject(
        pending('ScopedUsageTrendQuery')[0],
        new Error('network'),
      );
      await tick();
    });
    expect(
      screen.getByRole('heading', { name: 'errorBoundary.Title' }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /refresh/i }));
    if (pending('ScopedUsageTrendPresetQuery').length > 0) await answerPreset();
    await answer('ScopedUsageTrendQuery', {
      scopedSessionMetric: { result: [] },
    });

    expect(
      screen.getByText('session.usageTrend.NoMetricsYet'),
    ).toBeInTheDocument();
  });
});
