/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourcePresetSettingModalSharedTestQuery } from '../../../__generated__/ResourcePresetSettingModalSharedTestQuery.graphql';
import type { ResourcePresetSettingModalTestQuery } from '../../../__generated__/ResourcePresetSettingModalTestQuery.graphql';
import ResourcePresetSettingModal from './ResourcePresetSettingModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the resource-group field of the preset editor
 * (ADR-0001, FR-3415).
 *
 * A resource preset has NO project dimension: its only relation is
 * to a single resource group (`resourceGroupId`), and a null `resourceGroupId`
 * means the preset is global. So this modal must offer resource groups at ADMIN scope and must
 * expose no project affordance whatsoever — a project-narrowed list would hide
 * resource groups the admin is entitled to bind a global preset to.
 *
 * External behavior only: rendered fields + submitted mutation variables.
 */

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

const slotNames = vi.hoisted(
  () => ({ cpu: 'count', mem: 'bytes' }) as Record<string, string>,
);

vi.mock('../../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlots: () => [slotNames],
    useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
  };
});

// Decoy ambient project: nothing in this modal may narrow by a project, so a
// surviving ambient read would show up as a project-keyed select below.
vi.mock('../../../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
  };
});

vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    // Project-keyed variant: must NOT appear anywhere in this modal.
    BAIProjectResourceGroupSelect: (props: any) =>
      React.createElement('div', {
        'data-testid': 'mock-project-resource-group-select',
        'data-project-name': props.projectName ?? '',
      }),
    BAIResourceGroupSelect: (props: any) =>
      React.createElement('button', {
        'data-testid': 'mock-admin-resource-group-select',
        'data-allow-clear': String(!!props.allowClear),
        type: 'button',
        onClick: () => props.onChange?.('rg-from-admin-scope'),
      }),
  };
});

const messageError = vi.fn();

vi.mock('../../../app-shim', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: { error: messageError, success: vi.fn() },
        modal: {},
      }),
    },
  };
});

const FAILURES = [
  {
    name: 'the reason the server gave',
    error: Object.assign(new Error('No data returned for operation `x`.'), {
      source: { errors: [{ message: 'refused by the server' }] },
    }),
    shown: 'refused by the server',
  },
  {
    name: 'a network error',
    error: new Error('Failed to fetch'),
    shown: 'Failed to fetch',
  },
];

const renderModal = () => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  // The resolver settles every operation as it arrives, which also drops it
  // from `getAllOperations()` (that lists only PENDING ones). Record them here
  // instead, the same way the other contract tests in this stack do.
  const seenOperations: Array<{
    name: string;
    variables: Record<string, any>;
  }> = [];
  environment.mock.queueOperationResolver((operation) => {
    seenOperations.push({
      name: operation.request.node.params.name,
      variables: operation.request.variables,
    });
    return MockPayloadGenerator.generate(operation);
  });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <>
        <ResourcePresetSettingModal open onRequestClose={vi.fn()} />
      </>
    </RelayEnvironmentProvider>,
  );
  return { environment, seenOperations };
};

describe('ResourcePresetSettingModal resource-group scope contract (ADR-0001, FR-3415)', () => {
  it('lists resource groups at admin scope, independent of any project', async () => {
    renderModal();

    expect(
      await screen.findByTestId('mock-admin-resource-group-select'),
    ).toBeInTheDocument();
    // Neither a project-narrowed resource-group list nor any project picker.
    expect(
      screen.queryByTestId('mock-project-resource-group-select'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('general.Project')).not.toBeInTheDocument();
  });

  it('keeps the resource group optional so a global preset can be saved', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal();

    // The field is clearable — a preset with no resource group is global.
    expect(
      await screen.findByTestId('mock-admin-resource-group-select'),
    ).toHaveAttribute('data-allow-clear', 'true');

    await user.type(
      screen.getByLabelText('resourcePreset.PresetName'),
      'global-preset',
    );
    await user.type(screen.getByLabelText('cpu'), '1');
    // The memory field is a `BAIDynamicUnitInputNumber`: its `<label for>`
    // points at the form-item name while the real control is labelled by the
    // unit selector, so `getByLabelText('mem')` finds the label but no
    // control. Reach the input through its form-item row instead.
    // Astryx 0.4.0's NumberInput is a text-backed spinbutton (#4896), so
    // match the role, not `input[type="number"]`.
    const memInput = screen
      .getByText('mem')
      .closest('.uic-form-item')!
      .querySelector('input[role="spinbutton"]')!;
    await user.type(memInput, '1');
    await user.click(screen.getByRole('button', { name: /button.Create/ }));

    await waitFor(() => {
      const create = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalAdminCreateMutation',
      );
      expect(create).toBeDefined();
      expect(create?.variables.input.name).toBe('global-preset');
      expect(create?.variables.input).not.toHaveProperty('resourceGroupId');
    });
    expect(
      seenOperations.some(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalCreateMutation',
      ),
    ).toBe(false);
  });

  it('binds the preset to the resource group UUID the select emits', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderModal();

    await user.click(
      await screen.findByTestId('mock-admin-resource-group-select'),
    );
    await user.type(
      screen.getByLabelText('resourcePreset.PresetName'),
      'group-preset',
    );
    await user.type(screen.getByLabelText('cpu'), '1');
    const memInput = screen
      .getByText('mem')
      .closest('.uic-form-item')!
      .querySelector('input[role="spinbutton"]')!;
    await user.type(memInput, '1');
    await user.click(screen.getByRole('button', { name: /button.Create/ }));

    await waitFor(() => {
      const create = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalCreateMutation',
      );
      expect(create).toBeDefined();
      expect(create?.variables.input.name).toBe('group-preset');
      expect(create?.variables.input.resourceGroupId).toBe(
        'rg-from-admin-scope',
      );
    });
  });
});

const EXISTING_PRESET = {
  entityId: 'a3a7e6a4-1fd4-4c5d-9a6f-0a3f4b8e2c11',
  name: 'existing-preset',
  resourceSlots: [
    { slotName: 'cpu', quantity: '2' },
    { slotName: 'mem', quantity: '2147483648' },
  ],
  sharedMemory: null,
  resourceGroupId: null,
};

// Hands the modal a real fragment ref, the way `ResourcePresetList` does.
const EditModalHost = () => {
  const data = useLazyLoadQuery<ResourcePresetSettingModalTestQuery>(
    graphql`
      query ResourcePresetSettingModalTestQuery {
        adminResourcePresets {
          items {
            ...ResourcePresetSettingModalFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <ResourcePresetSettingModal
      open
      resourcePresetFrgmt={data.adminResourcePresets.items[0]}
      onRequestClose={vi.fn()}
    />
  );
};

const renderEditModal = (preset: Record<string, unknown> = EXISTING_PRESET) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const seenOperations: Array<{
    name: string;
    variables: Record<string, any>;
  }> = [];
  // A queued resolver is dropped after it answers once, and this render
  // issues two operations (the query, then the mutation) — so re-queue a
  // fresh wrapper before answering each one.
  const resolve = (operation: OperationDescriptor) => {
    seenOperations.push({
      name: operation.request.node.params.name,
      variables: operation.request.variables,
    });
    environment.mock.queueOperationResolver((next) => resolve(next));
    return MockPayloadGenerator.generate(operation, {
      ResourcePreset: () => preset,
    });
  };
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <EditModalHost />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return { seenOperations };
};

describe('ResourcePresetSettingModal edit contract', () => {
  it('sends only the changed name through the UUID-keyed update mutation', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal();

    const presetName = await screen.findByLabelText(
      'resourcePreset.PresetName',
    );
    expect(presetName).toHaveValue(EXISTING_PRESET.name);
    await user.clear(presetName);
    await user.type(presetName, 'renamed-preset');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      );
      expect(modify).toBeDefined();
      expect(modify?.variables.id).toBe(EXISTING_PRESET.entityId);
      expect(modify?.variables.input).toEqual({ name: 'renamed-preset' });
    });
    expect(
      seenOperations.some(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalCreateMutation' ||
          operation.name === 'ResourcePresetSettingModalAdminCreateMutation' ||
          operation.name === 'ResourcePresetSettingModalResourceGroupMutation',
      ),
    ).toBe(false);
  });

  it('fills the shared memory unrounded and leaves it out of an unrelated edit', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal({
      ...EXISTING_PRESET,
      sharedMemory: '100000000',
    });

    const presetName = await screen.findByLabelText(
      'resourcePreset.PresetName',
    );
    expect(screen.getByDisplayValue('95.367431640625')).toBeInTheDocument();
    await user.clear(presetName);
    await user.type(presetName, 'renamed-preset');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      );
      expect(modify?.variables.input).toEqual({ name: 'renamed-preset' });
    });
  });

  // Rounded to two decimals, these memory sizes fall below the shared memory.
  it.each([
    ['110000000', '110000000'],
    ['1614907703', '1612760220'],
  ])(
    'saves a rename when memory %s barely holds shared memory %s',
    async (mem, sharedMemory) => {
      const user = userEvent.setup();
      const { seenOperations } = renderEditModal({
        ...EXISTING_PRESET,
        resourceSlots: [
          { slotName: 'cpu', quantity: '2' },
          { slotName: 'mem', quantity: mem },
        ],
        sharedMemory,
      });

      const presetName = await screen.findByLabelText(
        'resourcePreset.PresetName',
      );
      await user.clear(presetName);
      await user.type(presetName, 'renamed-preset');
      await user.click(screen.getByRole('button', { name: /button.Save/ }));

      await waitFor(() => {
        const modify = seenOperations.find(
          (operation) =>
            operation.name === 'ResourcePresetSettingModalModifyMutation',
        );
        expect(modify?.variables.input).toEqual({ name: 'renamed-preset' });
      });
    },
  );

  it('blocks a save once memory is edited below the shared memory', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal({
      ...EXISTING_PRESET,
      resourceSlots: [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity: '110000000' },
      ],
      sharedMemory: '110000000',
    });

    // The memory and the shared memory fields hold the same number.
    const [memory] = await screen.findAllByDisplayValue('104.9041748046875');
    await user.clear(memory);
    await user.type(memory, '100');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    expect(
      await screen.findByText('resourcePreset.MemoryShouldBeLargerThanSHMEM'),
    ).toBeInTheDocument();
    expect(
      seenOperations.some(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      ),
    ).toBe(false);
  });

  it('keeps the stored memory when only the CPU is edited', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal({
      ...EXISTING_PRESET,
      resourceSlots: [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity: '110000000' },
      ],
    });

    const cpu = await screen.findByLabelText('cpu');
    await user.clear(cpu);
    await user.type(cpu, '3');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      );
      expect(modify?.variables.input).toEqual({
        resourceSlots: [
          { slotName: 'cpu', quantity: '3' },
          { slotName: 'mem', quantity: '110000000' },
        ],
      });
    });
  });

  it('sends the bytes of the memory typed in GiB', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal({
      ...EXISTING_PRESET,
      resourceSlots: [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity: '110000000' },
      ],
    });

    await screen.findByLabelText('resourcePreset.PresetName');
    const memInput = screen
      .getByText('mem')
      .closest('.uic-form-item')!
      .querySelector('input[role="spinbutton"]')!;
    await user.clear(memInput);
    await user.type(memInput, '2g');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      );
      expect(modify?.variables.input.resourceSlots).toContainEqual({
        slotName: 'mem',
        quantity: '2147483648',
      });
    });
  });

  it('moves the preset to another resource group with its own mutation', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal();

    await user.click(
      await screen.findByTestId('mock-admin-resource-group-select'),
    );
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const move = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalResourceGroupMutation',
      );
      expect(move).toBeDefined();
      expect(move?.variables.id).toBe(EXISTING_PRESET.entityId);
      expect(move?.variables.input).toEqual({
        resourceGroupId: 'rg-from-admin-scope',
      });
    });
    expect(
      seenOperations.some(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      ),
    ).toBe(false);
  });
});

describe('ResourcePresetSettingModal byte and count slots', () => {
  beforeAll(() => {
    slotNames['cuda.mem'] = 'bytes';
    slotNames['cuda.device'] = 'count';
  });
  afterAll(() => {
    delete slotNames['cuda.mem'];
    delete slotNames['cuda.device'];
  });

  const PRESET = {
    ...EXISTING_PRESET,
    resourceSlots: [
      { slotName: 'cpu', quantity: '2' },
      { slotName: 'mem', quantity: '100000000' },
      { slotName: 'cuda.mem', quantity: '17179869184' },
      { slotName: 'cuda.device', quantity: '0' },
    ],
  };

  it('fills GPU memory in GiB and sends a rename without the slots', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal(PRESET);

    const presetName = await screen.findByLabelText(
      'resourcePreset.PresetName',
    );
    expect(screen.getByLabelText('cuda.mem')).toHaveValue('16');
    await user.clear(presetName);
    await user.type(presetName, 'renamed-preset');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      );
      expect(modify?.variables.input).toEqual({ name: 'renamed-preset' });
    });
  });

  it('sends memory, GPU memory and counts, keeping a 0', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderEditModal(PRESET);

    const gpuMemory = await screen.findByLabelText('cuda.mem');
    await user.clear(gpuMemory);
    await user.type(gpuMemory, '8');
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() => {
      const modify = seenOperations.find(
        (operation) =>
          operation.name === 'ResourcePresetSettingModalModifyMutation',
      );
      expect(modify?.variables.input).toEqual({
        resourceSlots: [
          { slotName: 'cpu', quantity: '2' },
          { slotName: 'mem', quantity: '100000000' },
          { slotName: 'cuda.mem', quantity: '8589934592' },
          { slotName: 'cuda.device', quantity: '0' },
        ],
      });
    });
  });
});

const SharedModalHost = ({ mode }: { mode: 'edit' | 'create' | null }) => {
  const data = useLazyLoadQuery<ResourcePresetSettingModalSharedTestQuery>(
    graphql`
      query ResourcePresetSettingModalSharedTestQuery {
        adminResourcePresets {
          items {
            ...ResourcePresetSettingModalFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <BAIUnmountAfterClose>
      <ResourcePresetSettingModal
        open={mode !== null}
        resourcePresetFrgmt={
          mode === 'edit' ? data.adminResourcePresets.items[0] : undefined
        }
        onRequestClose={vi.fn()}
      />
    </BAIUnmountAfterClose>
  );
};

describe('ResourcePresetSettingModal as ResourcePresetList renders it', () => {
  it('opens Create with an empty form after an edit was closed', async () => {
    const environment: RelayMockEnvironment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ResourcePreset: () => EXISTING_PRESET,
      }),
    );
    const renderHost = (mode: 'edit' | 'create' | null) => (
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <SharedModalHost mode={mode} />
        </Suspense>
      </RelayEnvironmentProvider>
    );
    const { rerender } = render(renderHost('edit'));
    expect(
      await screen.findByLabelText('resourcePreset.PresetName'),
    ).toHaveValue(EXISTING_PRESET.name);

    rerender(renderHost(null));
    rerender(renderHost('create'));

    const presetName = await screen.findByLabelText(
      'resourcePreset.PresetName',
    );
    expect(presetName).toHaveValue('');
    expect(presetName).not.toHaveAttribute('readonly');
    expect(screen.getByLabelText('cpu')).toHaveValue('');
  });
});

describe('ResourcePresetSettingModal failed save', () => {
  it.each(FAILURES)('shows $name', async ({ error, shown }) => {
    const user = userEvent.setup();
    const environment: RelayMockEnvironment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      operation.request.node.params.name ===
      'ResourcePresetSettingModalAdminCreateMutation'
        ? error
        : MockPayloadGenerator.generate(operation),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <ResourcePresetSettingModal open onRequestClose={vi.fn()} />
      </RelayEnvironmentProvider>,
    );

    await user.type(
      await screen.findByLabelText('resourcePreset.PresetName'),
      'preset',
    );
    await user.type(screen.getByLabelText('cpu'), '1');
    const memInput = screen
      .getByText('mem')
      .closest('.uic-form-item')!
      .querySelector('input[role="spinbutton"]')!;
    await user.type(memInput, '1');
    await act(async () => {
      await user.click(screen.getByRole('button', { name: /button.Create/ }));
    });

    await waitFor(() => expect(messageError).toHaveBeenCalledWith(shown));
    messageError.mockClear();
  });
});
