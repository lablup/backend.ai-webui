/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import { Form } from '../../form-engine';
import type { Image } from '../ImageEnvironmentSelectFormItems';
import ResourceAllocationFormItems, {
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
} from './ResourceAllocationFormItems';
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

// The same fragment as its two callers mount it: Add Revision starts with no
// preset label, the session launcher with `auto-select` (#10390).

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../../hooks')>();
  const client = {
    _config: {},
    resourcePreset: { check: vi.fn().mockResolvedValue(null) },
    get_resource_slots: vi
      .fn()
      .mockResolvedValue({ cpu: 'count', mem: 'bytes' }),
  };
  return { ...originalModule, useSuspendedBackendaiClient: () => client };
});

let allowCustomResourceAllocation = true;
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
  useResourceGroupsForCurrentProject: () => ({ nonSftpResourceGroups: [] }),
}));

vi.mock('../../hooks/hooksUsingRelay', () => ({
  useCurrentKeyPairResourcePolicyLazyLoadQuery: () => [
    {
      keypairResourcePolicy: {
        max_containers_per_session: 4,
        max_concurrent_sessions: 10,
      },
    },
    vi.fn(),
  ],
}));

// The real `useResourceSlotsDetails` runs; only its request is replaced, so a
// test decides when the group's slots arrive.
let answerSlots: () => void;
let slotsAnswer: Promise<unknown>;
const requestSlots = () => slotsAnswer;

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    useBAISignedRequestWithPromise: () => requestSlots,
    BAIProjectResourceGroupSelect: () =>
      React.createElement('div', { 'data-testid': 'resource-group-select' }),
  };
});

vi.mock('../ResourcePresetSelect', async (importOriginal) => {
  const React = await import('react');
  const originalModule =
    await importOriginal<typeof import('../ResourcePresetSelect')>();
  return {
    ...originalModule,
    default: (props: any) =>
      React.createElement(
        'button',
        { type: 'button', onClick: () => props.onChange('preset-small') },
        'pick preset-small',
      ),
  };
});

const image: Image = {
  id: 'image-1',
  namespace: 'image',
  digest: 'digest',
  architecture: 'x86_64',
  humanized_name: 'Image',
  installed: true,
  labels: [],
  registry: 'registry',
  tag: 'tag',
  resource_limits: [
    { key: 'cpu', min: '1', max: null },
    { key: 'mem', min: '1g', max: null },
  ],
  base_image_name: undefined,
  tags: undefined,
  version: undefined,
  supported_accelerators: ['*'],
};

type FormItemsProps = Omit<
  React.ComponentProps<typeof ResourceAllocationFormItems>,
  'project'
>;
type Caller = { props: FormItemsProps; values: Record<string, unknown> };

const addRevision: Caller = {
  props: {
    enableResourcePresets: true,
    hideResourceGroupFormItem: true,
    keepRestoredAllocation: true,
  },
  values: {},
};
const sessionLauncher: Caller = {
  props: { enableResourcePresets: true, showRemainingWarning: true },
  values: { allocationPreset: 'auto-select' },
};

const renderCaller = async ({ props, values }: Caller) => {
  const environment = createMockEnvironment();
  _.times(2, () =>
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ScalingGroup: () => ({
          name: 'mock-rg',
          is_active: true,
          accelerator_quantum_size: null,
          resource_allocation_limit_for_sessions: null,
        }),
        ResourcePreset: () => ({
          id: 'preset-small',
          name: 'small',
          scaling_group_name: null,
        }),
        PresetAvailabilityV2: () => ({
          presetId: 'preset-small',
          name: 'small',
          resourceGroupName: null,
          available: true,
          sharedMemory: null,
          resourceSlots: [
            { resourceType: 'cpu', quantity: '2' },
            { resourceType: 'mem', quantity: String(4 * 1024 ** 3) },
          ],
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
            initialValues={_.merge(
              {},
              RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
              { resourceGroup: 'mock-rg', environments: { image } },
              values,
            )}
          >
            <ResourceAllocationFormItems
              project={{ id: 'project-id', name: 'project-name' }}
              {...props}
            />
          </Form>
        </Suspense>
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  await screen.findByRole('button', { name: 'pick preset-small' });
  return form;
};

const slotsArrive = async () => {
  await act(async () => answerSlots());
  // The CPU item renders once the group's slots are known.
  await screen.findByText('CPU');
  // The memory input remounts once after it mounts.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const typeInto = async (index: number, value: string) => {
  const input = screen.getAllByRole('spinbutton')[index];
  await act(async () => {
    fireEvent.change(input, { target: { value } });
    fireEvent.blur(input);
  });
};
const passThrough = async (index: number) => {
  await act(async () => {
    fireEvent.blur(screen.getAllByRole('spinbutton')[index]);
  });
};
const typeCpu = (value: string) => typeInto(0, value);
const typeMemory = (value: string) => typeInto(1, value);

const pickPreset = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'pick preset-small' }));
  });
};

const presetErrors = async (form: ReturnType<typeof Form.useForm>[0]) => {
  await act(async () => {
    await form.validateFields(['allocationPreset']).catch(() => {});
  });
  return form.getFieldError('allocationPreset');
};

beforeEach(() => {
  allowCustomResourceAllocation = true;
  slotsAnswer = new Promise((resolve) => {
    answerSlots = () =>
      resolve({
        cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
        mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
      });
  });
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ json: async () => ({ deviceInfo: {} }) }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Add Revision', () => {
  it('starts with no preset and reports the empty pick', async () => {
    const form = await renderCaller(addRevision);
    await slotsArrive();
    expect(form.getFieldValue('allocationPreset')).toBeUndefined();
    expect(await presetErrors(form)).toHaveLength(1);
  });

  it('typing CPU and memory without a preset is a custom allocation', async () => {
    const form = await renderCaller(addRevision);
    await slotsArrive();
    await typeCpu('3');
    await typeMemory('5');
    await waitFor(() =>
      expect(form.getFieldValue('allocationPreset')).toBe('custom'),
    );
    expect(form.getFieldValue(['resource', 'cpu'])).toBe(3);
    expect(parseFloat(form.getFieldValue(['resource', 'mem']))).toBe(5);
    expect(await presetErrors(form)).toEqual([]);
  });

  it('leaving the fields without typing still asks for a preset', async () => {
    const form = await renderCaller(addRevision);
    await slotsArrive();
    await passThrough(0);
    await passThrough(1);
    expect(form.getFieldValue('allocationPreset')).toBeUndefined();
    expect(await presetErrors(form)).toHaveLength(1);
  });

  it('typing only memory still asks for a preset', async () => {
    const form = await renderCaller(addRevision);
    await slotsArrive();
    await typeMemory('5');
    await waitFor(() =>
      expect(parseFloat(form.getFieldValue(['resource', 'mem']))).toBe(5),
    );
    expect(form.getFieldValue('allocationPreset')).toBeUndefined();
    expect(await presetErrors(form)).toHaveLength(1);
  });

  it('keeps a preset picked before the resource slots arrive', async () => {
    const form = await renderCaller(addRevision);
    await pickPreset();
    await slotsArrive();
    expect(form.getFieldValue('allocationPreset')).toBe('preset-small');
    expect(form.getFieldValue('resource')).toMatchObject({
      cpu: 2,
      mem: '4g',
    });
    expect(await presetErrors(form)).toEqual([]);
  });

  it('preset-only mode: a preset picked before the slots arrive carries its values', async () => {
    allowCustomResourceAllocation = false;
    const form = await renderCaller(addRevision);
    await pickPreset();
    await slotsArrive();
    expect(form.getFieldValue('allocationPreset')).toBe('preset-small');
    expect(form.getFieldValue('resource')).toMatchObject({
      cpu: 2,
      mem: '4g',
    });
  });
});

describe('session launcher', () => {
  it('starts on the first allocatable preset once the slots arrive', async () => {
    const form = await renderCaller(sessionLauncher);
    expect(form.getFieldValue('allocationPreset')).toBe('auto-select');
    await slotsArrive();
    await waitFor(() =>
      expect(form.getFieldValue('allocationPreset')).toBe('preset-small'),
    );
    expect(form.getFieldValue('resource')).toMatchObject({
      cpu: 2,
      mem: '4g',
    });
  });

  it('keeps a preset picked before the resource slots arrive', async () => {
    const form = await renderCaller(sessionLauncher);
    await pickPreset();
    await slotsArrive();
    expect(form.getFieldValue('allocationPreset')).toBe('preset-small');
    expect(form.getFieldValue('resource')).toMatchObject({
      cpu: 2,
      mem: '4g',
    });
  });

  it('an edit off the preset reads custom, back on it reads the preset', async () => {
    const form = await renderCaller(sessionLauncher);
    await slotsArrive();
    await waitFor(() =>
      expect(form.getFieldValue('allocationPreset')).toBe('preset-small'),
    );
    await typeCpu('3');
    expect(form.getFieldValue('allocationPreset')).toBe('custom');
    await typeCpu('2');
    expect(form.getFieldValue('allocationPreset')).toBe('preset-small');
  });

  it('a restored minimum-required keeps its label and the image minimum', async () => {
    const form = await renderCaller({
      ...sessionLauncher,
      values: { allocationPreset: 'minimum-required' },
    });
    await slotsArrive();
    await waitFor(() =>
      expect(form.getFieldValue(['resource', 'cpu'])).toBe(1),
    );
    expect(form.getFieldValue('allocationPreset')).toBe('minimum-required');
  });
});
