/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import AdminDeploymentPresetSettingPage from './AdminDeploymentPresetSettingPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const VARIANT_ID = '9f6ef04f-2f8a-4ca8-a1b3-95911f407f92';
const REVISION_ID = '11111111-2222-4333-8444-555555555555';
const DEPLOYMENT_ID = '66666666-7777-4888-9999-aaaaaaaaaaaa';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useResourceSlotsDetails: () => ({
    mergedResourceSlots: {},
    isLoading: false,
  }),
}));
vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message: {} }) },
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
  useCurrentDomain: () => 'default',
}));
vi.mock('../../hooks/useVariantConfigs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useVariantConfigs')>()),
  useCommonEnvVarConfigs: () => ({}),
}));
vi.mock('../../components/RuntimeParameterFormSection', () => ({
  default: (props: { initialPresetValues?: unknown }) => (
    <output data-testid="runtime-presets">
      {JSON.stringify(props.initialPresetValues ?? [])}
    </output>
  ),
  RUNTIME_PARAMS_NAMESPACE: 'runtimeParams',
}));

describe('AdminDeploymentPresetSettingPage from a model revision', () => {
  it('seeds the runtime variant preset values of the source', async () => {
    const environment = createMockEnvironment();
    for (let i = 0; i < 10; i++) {
      environment.mock.queueOperationResolver((operation) =>
        MockPayloadGenerator.generate(operation, {
          Deployment: () => ({ managedBy: 'MODEL_DEPLOYMENT' }),
          ModelRevisionPage: () => ({
            items: [
              {
                deploymentRevisionId: REVISION_ID,
                runtimeVariantId: VARIANT_ID,
                presetValues: [
                  { runtimeVariantPresetId: 'preset-1', value: '0.5' },
                ],
              },
            ],
          }),
          Query: () => ({
            adminRuntimeVariants: {
              items: [
                {
                  entityId: VARIANT_ID,
                  name: 'vllm',
                  readsVfolderConfigFiles: false,
                },
              ],
            },
          }),
        }),
      );
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RelayEnvironmentProvider environment={environment}>
          <NuqsTestingAdapter
            searchParams={`?sourceRevisionId=${REVISION_ID}&sourceModelDeploymentId=${DEPLOYMENT_ID}`}
          >
            <MemoryRouter>
              <Suspense fallback={null}>
                <AdminDeploymentPresetSettingPage />
              </Suspense>
            </MemoryRouter>
          </NuqsTestingAdapter>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByTestId('runtime-presets')).toHaveTextContent(
      '[{"presetId":"preset-1","value":"0.5"}]',
    );
  });
});
