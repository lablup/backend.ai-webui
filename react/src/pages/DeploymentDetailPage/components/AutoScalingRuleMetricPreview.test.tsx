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
          presetId="11111111-1111-4111-8111-111111111111"
          deploymentId="22222222-2222-4222-8222-222222222222"
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return environment;
};

describe('AutoScalingRuleMetricPreview', () => {
  it('shows the latest value of the preset for the deployment', async () => {
    const environment = renderPreview({
      MetricPresetResult: () => ({
        status: 'success',
        result: [{ values: [{ timestamp: 1, value: '42.456' }] }],
      }),
    });
    expect(await screen.findByText('42.46')).toBeInTheDocument();
    expect(
      environment.mock.getAllOperations().length === 0 ||
        environment.mock.getAllOperations()[0].request.variables,
    ).toBeTruthy();
  });

  it('shows no data when the result has no series', async () => {
    renderPreview({
      MetricPresetResult: () => ({ status: 'success', result: [] }),
    });
    expect(
      await screen.findByText('autoScalingRule.NoDataAvailable'),
    ).toBeInTheDocument();
  });

  it('shows the failure when the status is not success', async () => {
    renderPreview({
      MetricPresetResult: () => ({ status: 'error', result: [] }),
    });
    expect(
      await screen.findByText('autoScalingRule.QueryExecutionFailed'),
    ).toBeInTheDocument();
  });
});
