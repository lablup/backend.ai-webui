/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import MyResource from './MyResource';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-0000', name: 'default' }),
  useCurrentResourceGroup: () => ({ id: 'group-0000', name: 'default' }),
}));

// Only the statistics the card hands over matter here.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIBoardItemTitle: () => null,
  useBAIResourceSlots: () => ({
    mergedResourceSlots: {
      cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
    },
  }),
  ResourceStatistics: ({ resourceData }: { resourceData: unknown }) => (
    <pre data-testid="resource-data">{JSON.stringify(resourceData)}</pre>
  ),
}));

const renderCard = () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MyResource />
    </RelayEnvironmentProvider>,
  );
  return environment;
};

const readResourceData = async () =>
  JSON.parse((await screen.findByTestId('resource-data')).textContent ?? '');

const limits = ({
  used = [{ slotName: 'cpu', quantity: '3' }],
  assignable = [{ slotName: 'cpu', quantity: '4' }],
  resourceGroup = {
    capacity: [
      { slotName: 'cpu', quantity: '8' },
      { slotName: 'mem', quantity: '16' },
    ],
  },
}: {
  used?: Array<{ slotName: string; quantity: string | null }>;
  assignable?: Array<{ slotName: string; quantity: string | null }>;
  resourceGroup?: {
    capacity: Array<{ slotName: string; quantity: string }>;
  } | null;
} = {}) => ({
  data: {
    effectiveResourceLimits: {
      assignable,
      breakdown: { user: { used }, resourceGroup },
    },
  },
});

const resolveWith = (
  environment: ReturnType<typeof renderCard>,
  payload: ReturnType<typeof limits>,
) =>
  environment.mock.resolve(environment.mock.getMostRecentOperation(), payload);

describe('MyResource', () => {
  it('reads the limits of the current resource group and shows the used against the remaining', async () => {
    const environment = renderCard();
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables).toEqual({
      projectId: 'project-0000',
      resourceGroupId: 'group-0000',
      skip: false,
    });
    environment.mock.resolve(operation, limits());

    const data = await readResourceData();
    expect(data.cpu.used).toEqual({ current: 3, total: 7 });
    expect(data.cpu.free).toEqual({ current: 4, total: 7 });
  });

  it('keeps CPU and memory only when the group reports no capacity', async () => {
    resolveWith(
      renderCard(),
      limits({
        resourceGroup: null,
        assignable: [
          { slotName: 'cpu', quantity: '4' },
          { slotName: 'atom.device', quantity: null },
        ],
      }),
    );

    const data = await readResourceData();
    expect(data.cpu.used).toEqual({ current: 3, total: 7 });
    expect(data.accelerators).toEqual([]);
  });

  it('shows an accelerator the group has capacity of', async () => {
    resolveWith(
      renderCard(),
      limits({
        resourceGroup: {
          capacity: [
            { slotName: 'cpu', quantity: '8' },
            { slotName: 'atom.device', quantity: '2' },
          ],
        },
        assignable: [
          { slotName: 'cpu', quantity: '4' },
          { slotName: 'atom.device', quantity: null },
        ],
      }),
    );

    const data = await readResourceData();
    expect(data.accelerators.map((row: { key: string }) => row.key)).toEqual([
      'atom.device',
    ]);
  });

  it('keeps an accelerator in use even when the group has no capacity of it', async () => {
    resolveWith(
      renderCard(),
      limits({
        used: [
          { slotName: 'cpu', quantity: '3' },
          { slotName: 'atom.device', quantity: '1' },
        ],
      }),
    );

    const data = await readResourceData();
    expect(data.accelerators.map((row: { key: string }) => row.key)).toEqual([
      'atom.device',
    ]);
  });

  it('keeps a rejected query inside the card', async () => {
    const environment = renderCard();
    environment.mock.rejectMostRecentOperation(
      new Error('Cannot query field "effectiveResourceLimits"'),
    );

    expect(await readResourceData()).toEqual({
      cpu: null,
      memory: null,
      accelerators: [],
    });
  });
});
