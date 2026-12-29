/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { ManageImageResourceLimitModalTestQuery } from '../__generated__/ManageImageResourceLimitModalTestQuery.graphql';
import ManageImageResourceLimitModal from './ManageImageResourceLimitModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/backendai')>();
  return {
    ...originalModule,
    useResourceSlotsDetails: () => ({
      mergedResourceSlots: {
        cpu: { description: 'CPU', display_unit: 'Core' },
        mem: {
          description: 'Memory',
          display_unit: 'GiB',
          number_format: { binary: true },
        },
        'cuda.mem': {
          description: 'GPU Memory',
          display_unit: 'GiB',
          number_format: { binary: true },
        },
      },
    }),
  };
});

const Harness = () => {
  const { image } = useLazyLoadQuery<ManageImageResourceLimitModalTestQuery>(
    graphql`
      query ManageImageResourceLimitModalTestQuery @relay_test_operation {
        image(id: "00000000-0000-4000-8000-000000000001") {
          ...ManageImageResourceLimitModal_image
        }
      }
    `,
    {},
  );
  return (
    <ManageImageResourceLimitModal
      open
      imageFrgmt={image ?? null}
      onRequestClose={vi.fn()}
    />
  );
};

const renderModal = (
  image: Record<string, unknown>,
  environment = createMockEnvironment(),
) => {
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, { Image: () => image }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return environment;
};

const imageWith = (
  resourceLimits: Array<{ slotName: string; min: string }>,
  labels: Array<{ key: string; value: string }> = [],
) => ({
  entityId: '00000000-0000-4000-8000-000000000001',
  labels,
  labelOverrides: [],
  resourceLimits: resourceLimits.map((limit) => ({ ...limit, max: null })),
});

const save = async (environment: ReturnType<typeof createMockEnvironment>) => {
  await userEvent.click(screen.getByRole('button', { name: 'button.Save' }));
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  return environment.mock.getMostRecentOperation().request.variables.input
    .resourceLimits;
};

describe('ManageImageResourceLimitModal', () => {
  it('shows the mem the administrator saved as bytes with a unit', async () => {
    renderModal({
      entityId: '00000000-0000-4000-8000-000000000001',
      labels: [],
      labelOverrides: [],
      resourceLimits: [
        { slotName: 'cpu', min: '2', max: null },
        { slotName: 'mem', min: '1073741824', max: null },
      ],
    });

    expect(await screen.findByText('Memory')).toBeInTheDocument();
    expect(screen.getByDisplayValue('1')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('1073741824')).not.toBeInTheDocument();
  });

  it('says there is nothing to edit for an image with no limits', async () => {
    renderModal({
      entityId: '00000000-0000-4000-8000-000000000001',
      labels: [],
      labelOverrides: [],
      resourceLimits: [],
    });

    expect(
      await screen.findByText('environment.NoImageResourceLimitToModify'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'button.Save' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('environment.ResourceLimitAppliesToNewSessionsOnly'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'button.Close' }),
    ).toBeInTheDocument();
  });

  it('lists the slots the labels declare', async () => {
    renderModal({
      entityId: '00000000-0000-4000-8000-000000000001',
      labels: [{ key: 'ai.backend.resource.min.cpu', value: '1' }],
      labelOverrides: [],
      resourceLimits: [],
    });

    expect(await screen.findAllByText('CPU')).not.toHaveLength(0);
  });

  it('keeps the bytes of a mem it did not change', async () => {
    const environment = renderModal(
      imageWith([
        { slotName: 'cpu', min: '1' },
        { slotName: 'mem', min: '1100000000' },
      ]),
    );
    const cpu = await screen.findByRole('spinbutton', { name: 'CPU' });
    await userEvent.clear(cpu);
    await userEvent.type(cpu, '2');
    await userEvent.tab();

    expect(await save(environment)).toEqual([
      { slotName: 'cpu', min: '2', max: null },
      { slotName: 'mem', min: '1100000000', max: null },
    ]);
  });

  it('sends the GiB typed for GPU memory in bytes', async () => {
    const environment = renderModal(
      imageWith([{ slotName: 'cuda.mem', min: '1073741824' }]),
    );
    const gpuMemory = await screen.findByRole('spinbutton', {
      name: 'GPU Memory',
    });
    expect(gpuMemory).toHaveValue('1');
    await userEvent.clear(gpuMemory);
    await userEvent.type(gpuMemory, '16');
    await userEvent.tab();

    expect(await save(environment)).toEqual([
      { slotName: 'cuda.mem', min: '17179869184', max: null },
    ]);
  });

  it('shows the stored bytes of GPU memory in GiB', async () => {
    renderModal(imageWith([{ slotName: 'cuda.mem', min: '17179869184' }]));

    expect(
      await screen.findByRole('spinbutton', { name: 'GPU Memory' }),
    ).toHaveValue('16');
    expect(screen.getByText('GiB')).toBeInTheDocument();
  });

  it('reads a label minimum with a unit as the same size', async () => {
    const environment = renderModal(
      imageWith(
        [],
        [
          { key: 'ai.backend.resource.min.cpu', value: '1' },
          { key: 'ai.backend.resource.min.cuda.mem', value: '256m' },
        ],
      ),
    );
    expect(
      await screen.findByRole('spinbutton', { name: 'GPU Memory' }),
    ).toHaveValue('0.25');

    expect(await save(environment)).toEqual([
      { slotName: 'cpu', min: '1', max: null },
      { slotName: 'cuda.mem', min: '268435456', max: null },
    ]);
  });
});
