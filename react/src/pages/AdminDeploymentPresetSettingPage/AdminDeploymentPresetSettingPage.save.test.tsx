/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import AdminDeploymentPresetSettingPage from './AdminDeploymentPresetSettingPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const VARIANT_ID = '9f6ef04f-2f8a-4ca8-a1b3-95911f407f92';
const PRESET_ID = '11111111-2222-4333-8444-555555555555';
const PARAM_ID = '22222222-3333-4444-8555-666666666666';

const slots = {
  cpu: { display_unit: 'Core', number_format: { binary: false } },
  mem: { display_unit: 'GiB', number_format: { binary: true } },
  'cuda.mem': { display_unit: 'GiB', number_format: { binary: true } },
};

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message: { success: vi.fn(), error: vi.fn() } }) },
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
  useCurrentDomain: () => ({ id: 'domain-id', name: 'default' }),
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useResourceSlotsDetails: () => ({
    mergedResourceSlots: slots,
    isLoading: false,
  }),
}));
vi.mock('../../hooks/useVariantConfigs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useVariantConfigs')>()),
  useCommonEnvVarConfigs: () => ({}),
}));

interface Options {
  mem?: string;
  cudaMem?: string;
  presetValues?: Array<{ runtimeVariantPresetId: string; value: string }>;
  /** `false` leaves the preset definitions unread. */
  definitions?: 'loaded' | 'loading' | 'failed';
}

const renderPage = ({
  mem = '100000000',
  cudaMem,
  presetValues = [{ runtimeVariantPresetId: PARAM_ID, value: '2' }],
  definitions = 'loaded',
}: Options = {}) => {
  const environment = createMockEnvironment();
  const inputs: Array<Record<string, any>> = [];
  const resolve = (operation: any) => {
    const name = operation.request.node.params.name;
    if (name === 'useRuntimeParameterSchemaQuery') {
      if (definitions === 'failed') {
        return {
          data: { publicRuntimeVariants: null },
          errors: [{ message: 'boom', path: ['publicRuntimeVariants'] }],
        } as any;
      }
    }
    if (name === 'AdminDeploymentPresetSettingPageUpdateMutation') {
      inputs.push(operation.request.variables.input);
    }
    return MockPayloadGenerator.generate(operation, {
      DeploymentRevisionPreset: () => ({
        name: 'preset',
        description: 'before',
        runtimeVariantId: VARIANT_ID,
        imageId: 'image-id',
        clusterMode: 'SINGLE_NODE',
        clusterSize: 1,
        environ: null,
        resourceOpts: null,
        modelDefinition: null,
        resourceSlots: [
          { slotName: 'cpu', quantity: '1.000000' },
          { slotName: 'mem', quantity: mem },
          ...(cudaMem ? [{ slotName: 'cuda.mem', quantity: cudaMem }] : []),
        ],
        presetValues,
        deploymentDefaults: {
          openToPublic: false,
          replicaCount: 1,
          revisionHistoryLimit: 10,
          strategy: null,
        },
      }),
      RuntimeVariant: () => ({
        entityId: VARIANT_ID,
        name: 'vllm',
        readsVfolderConfigFiles: false,
        presets: {
          items: [
            {
              entityId: PARAM_ID,
              name: 'parallel',
              key: '--parallel',
              displayName: 'Parallel',
              rank: 1,
              category: 'general',
              required: false,
              presetTarget: 'ARGS',
              valueType: 'INT',
              defaultValue: null,
              uiOption: null,
            },
          ],
        },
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
        publicResourceSlotTypes: {
          items: ['cpu', 'mem', 'cuda.mem'].map((slotName) => ({
            id: slotName,
            slotName,
            slotType: slotName === 'cpu' ? 'COUNT' : 'BYTES',
            displayName: slotName,
            displayUnit: slotName === 'cpu' ? 'Core' : 'GiB',
            numberFormatBinary: slotName !== 'cpu',
            numberFormatRoundLength: 0,
          })),
        },
      }),
    });
  };
  for (let i = 0; i < 20; i++) {
    environment.mock.queueOperationResolver((operation) => {
      // Leaves the request pending.
      if (
        definitions === 'loading' &&
        operation.request.node.params.name === 'useRuntimeParameterSchemaQuery'
      ) {
        return undefined as any;
      }
      return resolve(operation);
    });
  }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <NuqsTestingAdapter searchParams="?step=review">
          <MemoryRouter initialEntries={[`/presets/${PRESET_ID}/edit`]}>
            <Suspense fallback={null}>
              <Routes>
                <Route
                  path="/presets/:presetId/edit"
                  element={<AdminDeploymentPresetSettingPage />}
                />
              </Routes>
            </Suspense>
          </MemoryRouter>
        </NuqsTestingAdapter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return inputs;
};

const save = async (inputs: Array<Record<string, any>>) => {
  await userEvent.click(
    await screen.findByRole('button', { name: 'button.Save' }),
  );
  await waitFor(() => expect(inputs).toHaveLength(1));
  return inputs[0]!;
};

const slotQuantities = (input: Record<string, any>) =>
  Object.fromEntries(
    input.resourceSlots.map((s: { slotName: string; quantity: string }) => [
      s.slotName,
      s.quantity,
    ]),
  );

describe('AdminDeploymentPresetSettingPage save', () => {
  it('keeps the memory of a preset whose description alone changed', async () => {
    const inputs = renderPage({ mem: '100000000' });
    const description = await screen.findByRole('textbox', {
      name: 'adminDeploymentPreset.Description',
      hidden: true,
    });
    await userEvent.type(description, ' after', {
      pointerEventsCheck: 0,
    });

    const input = await save(inputs);

    expect(input.description).toBe('before after');
    expect(slotQuantities(input)).toEqual({ cpu: '1', mem: '100000000' });
  });

  it('shows 16 for 16 GiB of GPU memory and sends the bytes back', async () => {
    const inputs = renderPage({ cudaMem: '17179869184' });

    expect(
      await screen.findByRole('spinbutton', { name: 'cuda.mem', hidden: true }),
    ).toHaveValue('16');
    expect(slotQuantities(await save(inputs))['cuda.mem']).toBe('17179869184');
  });

  it('sends 16 typed for GPU memory as bytes', async () => {
    const inputs = renderPage({ cudaMem: '1073741824' });
    const input = await screen.findByRole('spinbutton', {
      name: 'cuda.mem',
      hidden: true,
    });
    await userEvent.clear(input);
    await userEvent.type(input, '16{Tab}', { pointerEventsCheck: 0 });

    expect(slotQuantities(await save(inputs))['cuda.mem']).toBe('17179869184');
  });

  it('keeps the saved preset values', async () => {
    const inputs = renderPage();
    await screen.findByText(/Parallel: 2/);

    expect((await save(inputs)).presetValues).toEqual([
      { runtimeVariantPresetId: PARAM_ID, value: '2' },
    ]);
  });

  it('sends an empty list when every preset value is removed', async () => {
    const inputs = renderPage();
    await screen.findByText(/Parallel: 2/);
    await userEvent.click(
      screen.getByRole('button', {
        name: 'modelService.RuntimeParamRemove',
        hidden: true,
      }),
      { pointerEventsCheck: 0 },
    );

    expect((await save(inputs)).presetValues).toEqual([]);
  });

  it.each(['loading', 'failed'] as const)(
    'keeps the saved preset values when the definitions are %s',
    async (definitions) => {
      const inputs = renderPage({ definitions });

      expect((await save(inputs)).presetValues).toBeNull();
    },
  );
});
