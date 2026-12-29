/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { Form } from '../../form-engine';
import { toSlotQuantity } from '../../helper/deploymentRevisionJson';
import { RESOURCE_ALLOCATION_INITIAL_FORM_VALUES } from '../../helper/resourceAllocationDefaults';
import type { Image } from '../ImageEnvironmentSelectFormItems';
import ResourceAllocationFormItems from './ResourceAllocationFormItems';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import * as _ from 'lodash-es';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

// Where the "image does not support this accelerator type" error lands. In
// preset-only mode the accelerator-type item is hidden, so for values that
// are not a preset's the error must surface on the visible Resource Presets
// item instead (#10710); the other states must raise no type error at all.

const maxNotified = vi.hoisted(() => vi.fn());
vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string, options?: { max?: string }) => {
        if (key === 'general.MaxValueNotification') maxNotified(options?.max);
        return key;
      },
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

let allowCustomResourceAllocation = false;
vi.mock('../../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      _config: {},
    }),
  };
});
vi.mock('../../hooks/useWebUIConfig', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../hooks/useWebUIConfig')>();
  const { getDefaultLoginConfig } = await import('../../helper/loginConfig');
  return {
    ...actual,
    useEffectiveLoginConfig: () => ({
      ...getDefaultLoginConfig(),
      allowCustomResourceAllocation,
    }),
  };
});

vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project-name' }),
  useCurrentResourceGroup: () => ({ id: 'mock-rg-id', name: 'mock-rg' }),
  useResourceGroupsForCurrentProject: () => ({ nonSftpResourceGroups: [] }),
}));

vi.mock('../../hooks/hooksUsingRelay', () => ({
  useCurrentResourcePolicyLazyLoadQuery: () => [
    {
      resourcePolicy: {
        maxContainersPerSession: 4,
        maxConcurrentSessions: 10,
      },
    },
    vi.fn(),
  ],
}));

const SLOTS = {
  cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
  mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
  'cuda.device': { human_readable_name: 'CUDA GPU', display_unit: 'GPU' },
  'rocm.device': { human_readable_name: 'ROCm GPU', display_unit: 'GPU' },
  'tpu.device': { human_readable_name: 'TPU', display_unit: 'TPU' },
};
vi.mock('../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlots: () => [
      {
        cpu: 'count',
        mem: 'bytes',
        'cuda.device': 'count',
        'rocm.device': 'count',
        'tpu.device': 'count',
      },
      vi.fn(),
    ],
    useResourceSlotsDetails: () => ({
      isLoading: false,
      resourceSlotsInRG: SLOTS,
      mergedResourceSlots: SLOTS,
      deviceMetaData: undefined,
      refresh: vi.fn(),
    }),
  };
});

// The preset select's own Relay query is not under test; the Form.Item that
// wraps it (and renders the validator's error) is.
vi.mock('../ResourcePresetSelect', async (importOriginal) => {
  const React = await import('react');
  const originalModule =
    await importOriginal<typeof import('../ResourcePresetSelect')>();
  return {
    ...originalModule,
    default: (props: any) =>
      React.createElement(
        'div',
        { 'data-testid': 'mock-preset-select' },
        String(props.value),
        React.createElement(
          'button',
          { type: 'button', onClick: () => props.onChange?.('preset-ok') },
          'pick-ok-preset',
        ),
      ),
  };
});

type FormInstance = ReturnType<typeof Form.useForm>[0];

const makeImage = (supported_accelerators: string[]): Image => ({
  id: 'image-1',
  namespace: 'image',
  architecture: 'x86_64',
  name: 'registry/image:tag',
  labels: [],
  registry: 'registry',
  tag: 'tag',
  resource_limits: [
    { key: 'cpu', min: '1', max: null },
    { key: 'mem', min: '1g', max: null },
  ],
  base_image_name: 'image',
  tags: [],
  version: 'tag',
  supported_accelerators,
});
// Runs on ROCm or TPU, never on CUDA: two supported types, so no auto switch.
const rocmOrTpuImage = makeImage(['rocm', 'tpu']);
// Runs on no accelerator type the group has: R3 zeroes the accelerator.
const cpuOnlyImage = makeImage([]);

const PRESET_ID = 'preset-cuda';
const UNLIMITED_ASSIGNABLE = [
  { slotName: 'cpu', quantity: '64' },
  { slotName: 'mem', quantity: '137438953472' },
  { slotName: 'cuda.device', quantity: '8' },
  { slotName: 'rocm.device', quantity: '8' },
  { slotName: 'tpu.device', quantity: '8' },
];

type ExtraAcceleratorRules = React.ComponentProps<
  typeof ResourceAllocationFormItems
>['extraAcceleratorRules'];

const renderRestored = ({
  label,
  image,
  enableResourcePresets = true,
  extraAcceleratorRules,
  withTpField = false,
  initialTp = '1',
  assignable = UNLIMITED_ASSIGNABLE,
  sharedMemory = null,
  extraPresets = [],
  resourceSlots = [
    { slotName: 'cpu', quantity: '1' },
    { slotName: 'mem', quantity: '1073741824' },
    { slotName: 'cuda.device', quantity: '1' },
  ],
}: {
  assignable?: typeof UNLIMITED_ASSIGNABLE;
  sharedMemory?: string | null;
  extraPresets?: Array<Record<string, unknown>>;
  resourceSlots?: Array<{ slotName: string; quantity: string }>;
  label: string | null;
  image: Image;
  enableResourcePresets?: boolean;
  extraAcceleratorRules?: ExtraAcceleratorRules;
  withTpField?: boolean;
  initialTp?: string;
}) => {
  const environment = createMockEnvironment();
  // One resolver per query: the group list, the group id, the presets and the limits.
  _.times(8, () =>
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ResourceGroupPage: () => ({
          items: [
            { id: 'node-mock-rg', entityId: 'mock-rg-id', name: 'mock-rg' },
          ],
        }),
        ResourcePresetAvailabilitiesPayload: () => ({
          presets: [
            {
              presetId: PRESET_ID,
              name: 'cuda-preset',
              resourceGroupId: null,
              available: true,
              sharedMemory,
              resourceSlots,
            },
            ...extraPresets,
          ],
        }),
        EffectiveResourceLimits: () => ({
          assignable: assignable,
          breakdown: {
            user: { limits: [], used: [], assignable: assignable },
            project: null,
            domain: { limits: [], used: [], assignable: assignable },
            resourceGroup: null,
          },
        }),
      }),
    ),
  );
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const { result } = renderHook(() => Form.useForm()[0]);
  const form = result.current;
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={null}>
          <Form
            form={form}
            initialValues={{
              ...RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
              resourceGroup: 'mock-rg',
              allocationPreset: label,
              environments: { image },
              runtimeParams: { tp: initialTp },
              resource: {
                cpu: 1,
                mem: '1g',
                shmem: '0g',
                accelerator: 1,
                acceleratorType: 'cuda.device',
              },
            }}
          >
            {withTpField ? (
              <Form.Item name={['runtimeParams', 'tp']}>
                <input aria-label="tp" />
              </Form.Item>
            ) : null}
            <ResourceAllocationFormItems
              project={{ id: 'project-id', name: 'project-name' }}
              enableResourcePresets={enableResourcePresets}
              keepRestoredAllocation
              extraAcceleratorRules={extraAcceleratorRules}
              extraAcceleratorDependencies={[['runtimeParams', 'tp']]}
            />
          </Form>
        </Suspense>
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  return form;
};

const ERROR_KEY = 'session.launcher.AcceleratorTypeNotSupportedByImage';
const ITEMS = ['allocationPreset', ['resource', 'acceleratorType']];

// InputNumberWithSlider repeats its item's messages under its input (aria-hidden);
// count the item's own list only.
const ITEM_LIST = { ignore: 'script, style, .bai-input-slider__explain *' };

const itemOf = (element: HTMLElement) =>
  element.closest('[data-uic-field-item]')?.getAttribute('data-uic-field-item');

// Wait for the data to land, then validate both items explicitly so the
// assertions follow a completed validation, not a timer.
const validate = async (form: FormInstance) => {
  await waitFor(() =>
    expect(
      document.querySelector('[data-uic-field-item="resourceGroup"]'),
    ).not.toBeNull(),
  );
  await waitFor(() => expect(form.getFieldValue('resourceGroup')).toBeTruthy());
  await act(async () => {
    await form.validateFields(ITEMS).catch(() => {});
  });
};

const expectOneErrorOn = async (form: FormInstance, item: string) => {
  await validate(form);
  await waitFor(() => {
    const errors = screen.getAllByText(ERROR_KEY, ITEM_LIST);
    expect(errors).toHaveLength(1);
    expect(itemOf(errors[0])).toBe(item);
  });
};

const expectNoTypeError = async (form: FormInstance) => {
  await validate(form);
  expect(screen.queryAllByText(ERROR_KEY, ITEM_LIST)).toHaveLength(0);
};

describe('where an accelerator type the image does not support is reported', () => {
  describe('preset-only mode', () => {
    beforeEach(() => {
      allowCustomResourceAllocation = false;
    });

    it('a restored custom allocation: once, on the visible Resource Presets item', async () => {
      const form = renderRestored({ label: 'custom', image: rocmOrTpuImage });
      await expectOneErrorOn(form, 'allocationPreset');
    });

    it("a preset's own values: no type error (the preset validator owns them)", async () => {
      const form = renderRestored({ label: PRESET_ID, image: rocmOrTpuImage });
      await expectNoTypeError(form);
    });

    it('an empty label: no type error (`required` covers the empty pick)', async () => {
      const form = renderRestored({ label: null, image: rocmOrTpuImage });
      await expectNoTypeError(form);
      // The empty pick itself is what `required` reports.
      expect(form.getFieldError('allocationPreset')).toHaveLength(1);
    });

    it('an image that runs on no group type: no type error (the accelerator is zeroed instead)', async () => {
      const form = renderRestored({ label: 'custom', image: cpuOnlyImage });
      await expectNoTypeError(form);
    });

    it('without a preset item: on the (hidden) accelerator item that holds the type select, as before', async () => {
      const form = renderRestored({
        label: 'custom',
        image: rocmOrTpuImage,
        enableResourcePresets: false,
      });
      await expectOneErrorOn(form, 'resource_accelerator');
    });
  });

  it('free mode: once, on the accelerator item that holds the type select', async () => {
    allowCustomResourceAllocation = true;
    const form = renderRestored({ label: 'custom', image: rocmOrTpuImage });
    await expectOneErrorOn(form, 'resource_accelerator');
  });
});

describe('caller accelerator rules (extraAcceleratorRules)', () => {
  const WARNING = 'TP_NEEDS_MORE_GPUS';
  let formRef: FormInstance | undefined;
  const tpRule: ExtraAcceleratorRules = [
    {
      warningOnly: true,
      validator: async (_rule, value) => {
        const tp = Number(formRef?.getFieldValue(['runtimeParams', 'tp']));
        if (value < tp) return Promise.reject(WARNING);
      },
    },
  ];

  const renderWithTpRule = async () => {
    const form = renderRestored({
      label: PRESET_ID,
      image: makeImage(['cuda']),
      extraAcceleratorRules: tpRule,
      withTpField: true,
    });
    formRef = form;
    await waitFor(() =>
      expect(
        document.querySelector('[data-uic-field-item="resourceGroup"]'),
      ).not.toBeNull(),
    );
    await act(async () => {
      await form
        .validateFields([['resource', 'accelerator'], 'allocationPreset'])
        .catch(() => {});
    });
    return form;
  };

  const setTp = async (value: string) => {
    await act(async () => {
      fireEvent.change(screen.getByLabelText('tp'), { target: { value } });
    });
  };

  it('preset-only mode: reports on the visible Resource Presets item and follows a TP-only edit', async () => {
    allowCustomResourceAllocation = false;
    await renderWithTpRule();
    expect(screen.queryByText(WARNING, ITEM_LIST)).toBeNull();

    await setTp('2');
    const warning = await screen.findByText(WARNING, ITEM_LIST);
    expect(itemOf(warning)).toBe('allocationPreset');

    await setTp('1');
    await waitFor(() =>
      expect(screen.queryByText(WARNING, ITEM_LIST)).toBeNull(),
    );
  });

  it('free mode: a restored mismatch shows on load, before any edit', async () => {
    allowCustomResourceAllocation = true;
    formRef = renderRestored({
      label: PRESET_ID,
      image: makeImage(['cuda']),
      extraAcceleratorRules: tpRule,
      withTpField: true,
      initialTp: '2',
    });
    const warning = await screen.findByText(WARNING, ITEM_LIST);
    expect(itemOf(warning)).toBe('resource_accelerator');
  });

  it('free mode: reports on the accelerator item and follows a TP-only edit', async () => {
    allowCustomResourceAllocation = true;
    await renderWithTpRule();
    expect(screen.queryByText(WARNING, ITEM_LIST)).toBeNull();

    await setTp('2');
    const warning = await screen.findByText(WARNING, ITEM_LIST);
    expect(itemOf(warning)).toBe('resource_accelerator');

    await setTp('1');
    await waitFor(() =>
      expect(screen.queryByText(WARNING, ITEM_LIST)).toBeNull(),
    );
  });
});

describe('resource limit messages', () => {
  it('names the memory limit with at most 2 decimals', async () => {
    allowCustomResourceAllocation = true;
    const form = renderRestored({
      label: 'custom',
      image: makeImage(['cuda']),
      // 15.6658 GiB, which rounds to 15.67
      assignable: UNLIMITED_ASSIGNABLE.map((slot) =>
        slot.slotName === 'mem'
          ? { ...slot, quantity: String(Math.floor(15.6658 * 2 ** 30)) }
          : slot,
      ),
    });
    await validate(form);
    await act(async () => {
      form.setFieldValue(['resource', 'mem'], '20g');
      await form.validateFields([['resource', 'mem']]).catch(() => {});
    });
    await waitFor(() => expect(maxNotified).toHaveBeenCalledWith('15.66GiB'));
    // The slider's max mark names the same value.
    expect(screen.getByText('15.66g')).toBeInTheDocument();
    // The value the message names passes.
    await act(async () => {
      form.setFieldValue(['resource', 'mem'], '15.66g');
      await form.validateFields([['resource', 'mem']]).catch(() => {});
    });
    expect(form.getFieldError(['resource', 'mem'])).toEqual([]);
  });
});

describe('CPU limit', () => {
  it('names a fractional CPU limit with at most 2 decimals', async () => {
    allowCustomResourceAllocation = true;
    maxNotified.mockClear();
    const form = renderRestored({
      label: 'custom',
      image: makeImage(['cuda']),
      assignable: UNLIMITED_ASSIGNABLE.map((slot) =>
        slot.slotName === 'cpu' ? { ...slot, quantity: '3.336666' } : slot,
      ),
    });
    await validate(form);
    await act(async () => {
      form.setFieldValue(['resource', 'cpu'], 8);
      await form.validateFields([['resource', 'cpu']]).catch(() => {});
    });
    await waitFor(() => expect(maxNotified).toHaveBeenCalledWith('3.33'));
    expect(screen.getAllByText('3.33').length).toBeGreaterThan(0);
    expect(screen.queryByText('3.336666')).toBeNull();
  });
});

describe('an image with no CPU minimum', () => {
  it('fills 1 CPU and rejects 0', async () => {
    allowCustomResourceAllocation = true;
    const form = renderRestored({
      label: 'minimum-required',
      image: {
        ...makeImage([]),
        resource_limits: [{ key: 'mem', min: '1g', max: null }],
      },
    });
    act(() => form.setFieldValue(['resource', 'cpu'], 0));
    await validate(form);
    await waitFor(() =>
      expect(form.getFieldValue(['resource', 'cpu'])).toBe(1),
    );
    // `custom`, so the minimum is not written over the typed value.
    await act(async () => {
      form.setFieldValue('allocationPreset', 'custom');
      form.setFieldValue(['resource', 'cpu'], 0);
      await form.validateFields([['resource', 'cpu']]).catch(() => {});
    });
    expect(form.getFieldValue(['resource', 'cpu'])).toBe(0);
    expect(form.getFieldError(['resource', 'cpu'])).toHaveLength(1);
  });
});

describe('a preset with 0 CPU where custom allocation is off', () => {
  it('says why on the preset item until a valid preset is picked', async () => {
    allowCustomResourceAllocation = false;
    const slots = (cpu: string) => [
      { slotName: 'cpu', quantity: cpu },
      { slotName: 'mem', quantity: '2147483648' },
    ];
    const form = renderRestored({
      label: PRESET_ID,
      image: cpuOnlyImage,
      resourceSlots: slots('0'),
      extraPresets: [
        {
          presetId: 'preset-ok',
          name: 'ok-preset',
          resourceGroupId: null,
          available: true,
          sharedMemory: null,
          resourceSlots: slots('2'),
        },
      ],
    });
    await validate(form);
    // What picking the preset writes.
    act(() => form.setFieldValue(['resource', 'cpu'], 0));

    const error = await screen.findByText('CPU must be minimum 1', {
      ignore: 'script, style, [data-uic-field-item="resource_cpu"] *',
    });
    expect(itemOf(error)).toBe('allocationPreset');

    await act(async () => {
      fireEvent.click(screen.getByText('pick-ok-preset'));
    });
    expect(form.getFieldValue(['resource', 'cpu'])).toBe(2);
    await waitFor(() =>
      expect(form.getFieldError('allocationPreset')).toEqual([]),
    );
  });
});

describe('a preset whose memory and shared memory are close', () => {
  const SHMEM_ERROR = 'resourcePreset.SHMEMShouldBeSmallerThanMemory';

  const selectPreset = async (mem: string, sharedMemory: string | null) => {
    allowCustomResourceAllocation = true;
    const form = renderRestored({
      label: 'auto-select',
      // Its minimum stays below the preset's memory, so no limit is in play.
      image: {
        ...makeImage(['cuda']),
        resource_limits: [
          { key: 'cpu', min: '1', max: null },
          { key: 'mem', min: '256m', max: null },
        ],
      },
      sharedMemory,
      resourceSlots: [
        { slotName: 'cpu', quantity: '1' },
        { slotName: 'mem', quantity: mem },
      ],
    });
    await waitFor(() =>
      expect(form.getFieldValue('allocationPreset')).toBe(PRESET_ID),
    );
    await validate(form);
    return form;
  };

  // The memory field has no label of its own.
  const memoryInput = () =>
    document.querySelector<HTMLInputElement>(
      'input[aria-label="general.Select"]',
    )!;

  const enterAndLeaveMemory = async () => {
    await act(async () => {
      fireEvent.focus(memoryInput());
      fireEvent.blur(memoryInput());
    });
  };

  const validateResource = async (form: FormInstance) => {
    await act(async () => {
      await form
        .validateFields([
          ['resource', 'mem'],
          ['resource', 'shmem'],
        ])
        .catch(() => {});
    });
  };

  it('keeps the exact memory and the preset when the field is left unedited', async () => {
    const form = await selectPreset('1077000000', '1075000000');
    await enterAndLeaveMemory();
    await validateResource(form);

    const { mem, shmem } = form.getFieldValue('resource');
    expect(toSlotQuantity(mem)).toBe('1077000000');
    expect(toSlotQuantity(shmem)).toBe('1075000000');
    expect(form.getFieldValue('allocationPreset')).toBe(PRESET_ID);
    expect(form.getFieldError(['resource', 'mem'])).toEqual([]);
    expect(form.getFieldError(['resource', 'shmem'])).toEqual([]);
  });

  it('keeps a 4 GiB preset as `4g`', async () => {
    const form = await selectPreset(String(4 * 1024 ** 3), null);
    await enterAndLeaveMemory();

    expect(form.getFieldValue(['resource', 'mem'])).toBe('4g');
    expect(form.getFieldValue('allocationPreset')).toBe(PRESET_ID);
  });

  it('still rounds a typed memory and reports it when below the shared memory', async () => {
    const form = await selectPreset('1077000000', '1075000000');
    await act(async () => {
      fireEvent.focus(memoryInput());
      fireEvent.change(memoryInput(), { target: { value: '1025.01' } });
      fireEvent.blur(memoryInput());
    });
    await validateResource(form);

    expect(form.getFieldValue(['resource', 'mem'])).toBe('1025.00m');
    expect(form.getFieldError(['resource', 'shmem'])).toEqual([SHMEM_ERROR]);
  });
});
