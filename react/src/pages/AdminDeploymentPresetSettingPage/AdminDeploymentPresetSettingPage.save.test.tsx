/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import AdminDeploymentPresetSettingPage from './AdminDeploymentPresetSettingPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense, useSyncExternalStore } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const VARIANT_ID = '9f6ef04f-2f8a-4ca8-a1b3-95911f407f92';
const PRESET_ID = '11111111-2222-4333-8444-555555555555';
const PARAM_ID = '22222222-3333-4444-8555-666666666666';

const OTHER_PARAM_ID = '33333333-4444-4555-8666-777777777777';
const UNREAD_PARAM_ID = '44444444-5555-4666-8777-888888888888';

const PARTNER_ID = '55555555-6666-4777-8888-999999999999';
const OPEN_ID = '66666666-7777-4888-9999-aaaaaaaaaaaa';
const GROUPS = [
  {
    id: 'g1',
    entityId: PARTNER_ID,
    name: 'partner-auth',
    purpose: 'AUTHENTICATED',
  },
  { id: 'g2', entityId: OPEN_ID, name: 'open', purpose: 'PUBLIC' },
];

// jsdom has no layout; the open group list scrolls to its active option.
Element.prototype.scrollIntoView = vi.fn();

// Found by the name search only: not among the first 100 groups.
const FAR_ID = '77777777-8888-4999-aaaa-bbbbbbbbbbbb';
const FAR_GROUP = {
  id: 'g3',
  entityId: FAR_ID,
  name: 'far',
  purpose: 'PUBLIC',
};

const slotLoading = vi.hoisted(() => {
  const listeners = new Set<() => void>();
  const store = {
    value: false,
    set: (value: boolean) => {
      store.value = value;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return store;
});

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
  useResourceSlotsDetails: () => {
    const isLoading = useSyncExternalStore(
      slotLoading.subscribe,
      () => slotLoading.value,
    );
    return { mergedResourceSlots: isLoading ? {} : slots, isLoading };
  },
}));
vi.mock('../../hooks/useVariantConfigs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useVariantConfigs')>()),
  useCommonEnvVarConfigs: () => ({}),
}));

interface Options {
  mem?: string;
  cudaMem?: string;
  presetValues?: Array<{ runtimeVariantPresetId: string; value: string }>;
  /** Default of the first definition; the second one's is `4`. */
  defaultValue?: string | null;
  /** `false` leaves the preset definitions unread. */
  definitions?: 'loaded' | 'loading' | 'failed';
  ingressFrontends?: Array<{
    targetPort: number | null;
    ingressGatewayGroupId: string;
  }> | null;
}

const renderPage = ({
  mem = '100000000',
  cudaMem,
  presetValues = [{ runtimeVariantPresetId: PARAM_ID, value: '2' }],
  definitions = 'loaded',
  defaultValue = null,
  ingressFrontends = null,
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
    const isNameSearch =
      name === 'PresetIngressGatewayGroupSelectQuery' &&
      !!operation.request.variables.filter;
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
          ingressFrontends,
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
            { id: PARAM_ID, name: 'Parallel', defaultValue },
            { id: OTHER_PARAM_ID, name: 'Other', defaultValue: '4' },
          ].map((param, rank) => ({
            entityId: param.id,
            name: param.name.toLowerCase(),
            key: `--${param.name.toLowerCase()}`,
            displayName: param.name,
            rank,
            category: 'general',
            required: false,
            presetTarget: 'ARGS',
            valueType: 'INT',
            defaultValue: param.defaultValue,
            uiOption: null,
          })),
        },
      }),
      Query: () => ({
        adminIngressGatewayGroups: isNameSearch
          ? { totalCount: 1, items: [FAR_GROUP] }
          : { totalCount: 2, items: GROUPS },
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
  for (let i = 0; i < 40; i++) {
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

const findRemoveButtons = () =>
  screen.findAllByRole('button', {
    name: 'modelService.RuntimeParamRemove',
    hidden: true,
  });

const stored = (runtimeVariantPresetId: string, value: string) => ({
  runtimeVariantPresetId,
  value,
});

const slotQuantities = (input: Record<string, any>) =>
  Object.fromEntries(
    input.resourceSlots.map((s: { slotName: string; quantity: string }) => [
      s.slotName,
      s.quantity,
    ]),
  );

describe('AdminDeploymentPresetSettingPage save', () => {
  afterEach(() => slotLoading.set(false));

  it('shows the form after the slot information is read', async () => {
    slotLoading.set(true);
    renderPage({ cudaMem: '17179869184' });
    await screen.findByText('adminDeploymentPreset.EditPreset');

    expect(
      screen.queryByRole('button', { name: 'button.Save' }),
    ).not.toBeInTheDocument();

    act(() => slotLoading.set(false));

    expect(
      await screen.findByRole('spinbutton', { name: 'cuda.mem', hidden: true }),
    ).toHaveValue('16');
  });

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
    const [remove] = await findRemoveButtons();
    await userEvent.click(remove!, { pointerEventsCheck: 0 });

    expect((await save(inputs)).presetValues).toEqual([]);
  });

  it('keeps a lone saved value equal to the default', async () => {
    const inputs = renderPage({ defaultValue: '2' });
    await findRemoveButtons();
    await userEvent.type(
      screen.getByRole('textbox', {
        name: 'adminDeploymentPreset.Description',
        hidden: true,
      }),
      ' after',
      { pointerEventsCheck: 0 },
    );

    expect((await save(inputs)).presetValues).toEqual([stored(PARAM_ID, '2')]);
  });

  it('keeps every saved value when one equals the default', async () => {
    const presetValues = [stored(PARAM_ID, '2'), stored(OTHER_PARAM_ID, '4')];
    const inputs = renderPage({ presetValues });
    await waitFor(async () =>
      expect(await findRemoveButtons()).toHaveLength(2),
    );

    expect((await save(inputs)).presetValues).toEqual(presetValues);
  });

  it('keeps a saved value without a read definition', async () => {
    const presetValues = [stored(PARAM_ID, '2'), stored(UNREAD_PARAM_ID, 'x')];
    const inputs = renderPage({ presetValues });
    await findRemoveButtons();

    expect((await save(inputs)).presetValues).toEqual(presetValues);
  });

  it('keeps it when every shown value is removed', async () => {
    const inputs = renderPage({
      presetValues: [stored(PARAM_ID, '2'), stored(UNREAD_PARAM_ID, 'x')],
    });
    const [remove] = await findRemoveButtons();
    await userEvent.click(remove!, { pointerEventsCheck: 0 });

    expect((await save(inputs)).presetValues).toEqual([
      stored(UNREAD_PARAM_ID, 'x'),
    ]);
  });

  it('drops a removed value equal to the default', async () => {
    const inputs = renderPage({
      presetValues: [stored(OTHER_PARAM_ID, '4')],
    });
    const [remove] = await findRemoveButtons();
    await userEvent.click(remove!, { pointerEventsCheck: 0 });

    expect((await save(inputs)).presetValues).toEqual([]);
  });

  it.each(['loading', 'failed'] as const)(
    'keeps the saved preset values when the definitions are %s',
    async (definitions) => {
      const inputs = renderPage({ definitions });

      expect((await save(inputs)).presetValues).toBeNull();
    },
  );

  const toggleGroup = async (name: RegExp) => {
    const trigger = await screen.findByRole('combobox', {
      name: 'ingressGatewayGroup.IngressGatewayGroup',
      hidden: true,
    });
    if (trigger.getAttribute('aria-expanded') !== 'true') {
      await userEvent.click(trigger, { pointerEventsCheck: 0 });
    }
    await userEvent.click(
      await screen.findByRole('option', { name, hidden: true }),
      { pointerEventsCheck: 0 },
    );
  };
  const partner = { targetPort: 8000, ingressGatewayGroupId: PARTNER_ID };

  it('leaves the groups out when they did not change', async () => {
    const inputs = renderPage({ ingressFrontends: [partner] });
    await userEvent.type(
      await screen.findByRole('textbox', {
        name: 'adminDeploymentPreset.Description',
        hidden: true,
      }),
      ' after',
      { pointerEventsCheck: 0 },
    );

    expect((await save(inputs)).deploymentDefaults).not.toHaveProperty(
      'ingressFrontends',
    );
  });

  it('keeps the stored port when a public group is added', async () => {
    const inputs = renderPage({ ingressFrontends: [partner] });
    await toggleGroup(/open/);

    expect(
      await screen.findByText('appAddress.PublicNotice'),
    ).toBeInTheDocument();
    expect((await save(inputs)).deploymentDefaults.ingressFrontends).toEqual([
      partner,
      { targetPort: null, ingressGatewayGroupId: OPEN_ID },
    ]);
  });

  it('shows the saved public group as selected', async () => {
    renderPage({
      ingressFrontends: [{ targetPort: null, ingressGatewayGroupId: OPEN_ID }],
    });

    await waitFor(() =>
      expect(
        screen.getByRole('combobox', {
          name: 'ingressGatewayGroup.IngressGatewayGroup',
          hidden: true,
        }),
      ).toHaveTextContent('open'),
    );
    expect(screen.getByText('appAddress.PublicNotice')).toBeInTheDocument();
  });

  it('sends null when every group is removed', async () => {
    const inputs = renderPage({ ingressFrontends: [partner] });
    await toggleGroup(/partner-auth/);

    expect(
      await screen.findByText('adminDeploymentPreset.IngressFrontendsNotSet'),
    ).toBeInTheDocument();
    expect((await save(inputs)).deploymentDefaults.ingressFrontends).toBeNull();
  });

  it('keeps a preset that makes no address', async () => {
    const inputs = renderPage({ ingressFrontends: [] });

    expect(
      await screen.findByText('adminDeploymentPreset.IngressFrontendsNone'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('ingressGatewayGroup.NoAddress'),
    ).toBeInTheDocument();
    expect((await save(inputs)).deploymentDefaults).not.toHaveProperty(
      'ingressFrontends',
    );
  });

  const ports = [partner, { ...partner, targetPort: 9000 }];
  const partnerRow =
    'partner-auth, ingressGatewayGroup.Authenticated, appAddress.PortNumber';

  it('gives a group picked again its stored ports', async () => {
    const inputs = renderPage({ ingressFrontends: ports });
    await toggleGroup(/partner-auth/);
    await toggleGroup(/partner-auth/);

    await waitFor(() =>
      expect(screen.getAllByText(partnerRow)).toHaveLength(2),
    );
    expect((await save(inputs)).deploymentDefaults).not.toHaveProperty(
      'ingressFrontends',
    );
  });

  it('keeps those ports when another group is added', async () => {
    const inputs = renderPage({ ingressFrontends: ports });
    await toggleGroup(/partner-auth/);
    await toggleGroup(/partner-auth/);
    await toggleGroup(/open/);

    expect((await save(inputs)).deploymentDefaults.ingressFrontends).toEqual([
      ...ports,
      { targetPort: null, ingressGatewayGroupId: OPEN_ID },
    ]);
  });

  it('keeps the name of a searched group after the search is cleared', async () => {
    const inputs = renderPage();
    const trigger = await screen.findByRole('combobox', {
      name: 'ingressGatewayGroup.IngressGatewayGroup',
      hidden: true,
    });
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    // Every searchable select on the page has one; take the open list's.
    const option = await screen.findByRole('option', {
      name: /partner-auth/,
      hidden: true,
    });
    const popover = option.closest<HTMLElement>('[popover]')!;
    const search = () =>
      within(popover).getByRole('combobox', {
        name: 'Search options',
        hidden: true,
      });
    await userEvent.type(search(), 'far', { pointerEventsCheck: 0 });
    await userEvent.click(
      await screen.findByRole('option', { name: /far/, hidden: true }),
      { pointerEventsCheck: 0 },
    );
    await userEvent.clear(search());
    await screen.findByRole('option', { name: /partner-auth/, hidden: true });

    expect(trigger).toHaveTextContent('far');
    expect(screen.getByText('appAddress.PublicNotice')).toBeInTheDocument();
    expect(
      screen.getByText('far, ingressGatewayGroup.Public'),
    ).toBeInTheDocument();
    expect((await save(inputs)).deploymentDefaults.ingressFrontends).toEqual([
      { targetPort: null, ingressGatewayGroupId: FAR_ID },
    ]);
  });
});
