/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/resizeObserver.mock.js';
import AutoScalingRuleMetricPreview from './AutoScalingRuleMetricPreview';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const renderPreview = (
  resolver: Parameters<typeof MockPayloadGenerator.generate>[1],
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, resolver),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <AutoScalingRuleMetricPreview
          queryTemplate="avg(backendai_container_utilization)"
          deploymentId="22222222-2222-4222-8222-222222222222"
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return environment;
};

describe('AutoScalingRuleMetricPreview', () => {
  it('shows the latest value of the query', async () => {
    renderPreview({
      SessionMetricResult: () => ({
        status: 'success',
        result: [{ values: [{ timestamp: 1, value: '42.456' }] }],
      }),
    });
    expect(await screen.findByText('42.46')).toBeInTheDocument();
  });

  it('runs the query for the deployment', () => {
    const environment = createMockEnvironment();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <AutoScalingRuleMetricPreview
            queryTemplate="avg(backendai_container_utilization)"
            deploymentId="22222222-2222-4222-8222-222222222222"
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );
    expect(environment.mock.getMostRecentOperation().request.variables).toEqual(
      {
        query: 'avg(backendai_container_utilization)',
        deploymentId: '22222222-2222-4222-8222-222222222222',
      },
    );
  });

  it('shows no data when the result has no series', async () => {
    renderPreview({
      SessionMetricResult: () => ({ status: 'success', result: [] }),
    });
    expect(
      await screen.findByText('autoScalingRule.NoDataAvailable'),
    ).toBeInTheDocument();
  });

  it('shows the failure when the status is not success', async () => {
    renderPreview({
      SessionMetricResult: () => ({ status: 'error', result: [] }),
    });
    expect(
      await screen.findByText('autoScalingRule.QueryExecutionFailed'),
    ).toBeInTheDocument();
  });
});
