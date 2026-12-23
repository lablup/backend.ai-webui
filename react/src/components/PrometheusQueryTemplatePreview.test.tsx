/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import PrometheusQueryTemplatePreview from './PrometheusQueryTemplatePreview';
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

const renderPreview = (isNodeMetric: boolean) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      SessionMetricResult: () => ({
        status: 'success',
        result: [{ values: [{ timestamp: 1, value: '1' }] }],
      }),
      AgentMetricResult: () => ({
        status: 'success',
        result: [{ values: [{ timestamp: 1, value: '2' }] }],
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <PrometheusQueryTemplatePreview
          queryTemplate="up"
          isNodeMetric={isNodeMetric}
        />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('PrometheusQueryTemplatePreview', () => {
  it('previews a session preset over the session metrics', async () => {
    renderPreview(false);
    expect(await screen.findByText('1')).toBeInTheDocument();
  });

  it('previews a node preset over the node metrics', async () => {
    renderPreview(true);
    expect(await screen.findByText('2')).toBeInTheDocument();
  });
});
