/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import { MyResourcesInResourceGroup } from './MyResourcesPanel';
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

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIResourceSlots: () => ({ mergedResourceSlots: {} }),
  ResourceStatistics: ({ resourceData }: { resourceData: unknown }) => (
    <pre data-testid="resource-data">{JSON.stringify(resourceData)}</pre>
  ),
}));

const renderCard = () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MyResourcesInResourceGroup
        projectId="project-0000"
        resourceGroupId="group-0000"
        fetchKey="0"
      />
    </RelayEnvironmentProvider>,
  );
  return environment;
};

const user = {
  used: [{ slotName: 'cpu', quantity: '3' }],
  assignable: [
    { slotName: 'cpu', quantity: '4' },
    { slotName: 'cuda.device', quantity: null },
    { slotName: 'atom.device', quantity: null },
  ],
};

const effectiveLimits = (
  resourceGroup: {
    capacity: Array<{ slotName: string; quantity: string }>;
    free: Array<{ slotName: string; quantity: string }>;
  } | null,
  userOverride = user,
) => ({
  effectiveResourceLimits: {
    breakdown: {
      user: userOverride,
      project: { assignable: [] },
      resourceGroup,
    },
  },
});

const readResourceData = async () =>
  JSON.parse((await screen.findByTestId('resource-data')).textContent ?? '');

describe('MyResourcesInResourceGroup', () => {
  it('lists only the slots the resource group offers', async () => {
    const environment = renderCard();
    environment.mock.resolve(environment.mock.getMostRecentOperation(), {
      data: effectiveLimits({
        capacity: [
          { slotName: 'cpu', quantity: '8' },
          { slotName: 'cuda.device', quantity: '2' },
        ],
        free: [],
      }),
    });

    const data = await readResourceData();
    expect(data.cpu.used).toEqual({ current: 3, total: 7 });
    expect(data.accelerators.map((a: { key: string }) => a.key)).toEqual([
      'cuda.device',
    ]);
  });

  it('keeps CPU and memory only when the group reports no capacity', async () => {
    const environment = renderCard();
    environment.mock.resolve(environment.mock.getMostRecentOperation(), {
      data: effectiveLimits({ capacity: [], free: [] }),
    });

    const data = await readResourceData();
    expect(data.cpu.used).toEqual({ current: 3, total: 7 });
    expect(data.accelerators).toEqual([]);
  });

  it('does not list an accelerator used in other groups when the capacity is unknown', async () => {
    const environment = renderCard();
    environment.mock.resolve(environment.mock.getMostRecentOperation(), {
      data: effectiveLimits(null, {
        ...user,
        used: [
          { slotName: 'cpu', quantity: '3' },
          { slotName: 'cuda.device', quantity: '2' },
        ],
      }),
    });

    const data = await readResourceData();
    expect(data.accelerators).toEqual([]);
  });
});
