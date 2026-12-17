/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import PrometheusQueryPresetEditorModal from './PrometheusQueryPresetEditorModal';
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
  // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// The template preview, shown only to a superadmin, runs its own query.
vi.mock('../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/backendai')>()),
  useCurrentUserRole: () => 'admin',
}));

describe('PrometheusQueryPresetEditorModal', () => {
  it('opens the create form filled with the given initial values', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        Query: () => ({ adminMetricPresetCategories: { items: [] } }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <PrometheusQueryPresetEditorModal
            open
            initialValues={{
              name: 'gpu-by-node',
              metricName: 'DCGM_FI_DEV_GPU_UTIL',
              queryTemplate: 'avg(DCGM_FI_DEV_GPU_UTIL{${{labels}}})',
              groupLabels: ['Hostname'],
            }}
            onRequestClose={vi.fn()}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(
      await screen.findByRole('textbox', {
        name: 'prometheusQueryPreset.Name',
      }),
    ).toHaveValue('gpu-by-node');
    expect(
      screen.getByRole('textbox', { name: 'prometheusQueryPreset.MetricName' }),
    ).toHaveValue('DCGM_FI_DEV_GPU_UTIL');
    expect(
      screen.getByRole('textbox', {
        name: 'prometheusQueryPreset.QueryTemplate',
      }),
    ).toHaveValue('avg(DCGM_FI_DEV_GPU_UTIL{${{labels}}})');
    expect(screen.getByText('Hostname')).toBeInTheDocument();
    expect(
      screen.getByText('prometheusQueryPreset.CreatePreset'),
    ).toBeVisible();
  });
});
