/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AdminRuntimeVariantDetailPage from './AdminRuntimeVariantDetailPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const VARIANT_ID = '9f6ef04f-2f8a-4ca8-a1b3-95911f407f92';

const navigate = vi.fn();

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../hooks', () => ({ useWebUINavigate: () => navigate }));
vi.mock('../../components/ResourceNumbersOfSession', () => ({
  ResourceNumbersOfSession: () => null,
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIRuntimeVariantPresetSettingModal: ({
    open,
    defaultRuntimeVariantId,
  }: {
    open: boolean;
    defaultRuntimeVariantId?: string;
  }) => (open ? <div>modal for {defaultRuntimeVariantId}</div> : null),
}));

const renderPage = (items: Array<object>) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Query: () => ({ adminRuntimeVariants: { items } }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter initialEntries={[`/${VARIANT_ID}`]}>
        <Suspense fallback={null}>
          <Routes>
            <Route
              path=":runtimeVariantId"
              element={<AdminRuntimeVariantDetailPage />}
            />
          </Routes>
        </Suspense>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
};

const vllm = {
  entityId: VARIANT_ID,
  name: 'vllm',
  defaultModelDefinition: {
    models: [
      {
        service: {
          start_command: "vllm serve '{model_path}'",
          port: 8000,
          health_check: { enable: true, path: '/health' },
        },
      },
    ],
  },
  presets: {
    totalCount: 1,
    items: [{ id: 'p1', name: 'max-len', key: '--max-model-len' }],
  },
  deploymentRevisionPresets: { totalCount: 0, items: [] },
};

describe('AdminRuntimeVariantDetailPage', () => {
  it('shows the execution definition and the parameters', async () => {
    renderPage([vllm]);

    expect(
      await screen.findByText("vllm serve '{model_path}'"),
    ).toBeInTheDocument();
    expect(screen.getByText('8000')).toBeInTheDocument();
    expect(screen.getByText('/health')).toBeInTheDocument();
    expect(screen.getByText('--max-model-len')).toBeInTheDocument();
  });

  it.each([
    [{ path: '/health' }, 'adminRuntimeVariant.HealthCheckDisabled'],
    [
      { enable: false, path: '/health' },
      'adminRuntimeVariant.HealthCheckDisabled',
    ],
    [undefined, '-'],
  ])('shows no check path for the health check %o', async (check, text) => {
    renderPage([
      {
        ...vllm,
        defaultModelDefinition: {
          models: [
            {
              service: {
                start_command: 'serve',
                port: 8080,
                health_check: check,
              },
            },
          ],
        },
      },
    ]);

    expect(await screen.findByText(text)).toBeInTheDocument();
    expect(screen.queryByText('/health')).not.toBeInTheDocument();
  });

  it('opens the preset form and the parameter modal for the variant', async () => {
    renderPage([vllm]);

    await userEvent.click(
      await screen.findByRole('button', {
        name: /adminRuntimeVariant.CreatePresetWithRuntime/,
      }),
    );
    expect(navigate).toHaveBeenCalledWith({
      pathname: '/admin/deployments/deployment-presets/new',
      search: `runtimeVariantId=${VARIANT_ID}`,
    });

    await userEvent.click(
      screen.getByRole('button', { name: /adminRuntimeVariant.AddParameter/ }),
    );
    expect(screen.getByText(`modal for ${VARIANT_ID}`)).toBeInTheDocument();
  });

  it('says the variant is not found for an unknown id', async () => {
    renderPage([]);

    expect(
      await screen.findByText('adminRuntimeVariant.NotFound'),
    ).toBeInTheDocument();
  });
});
