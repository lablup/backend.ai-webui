/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import SessionMonitorResourceUsage from '../components/SessionMonitor/SessionMonitorResourceUsage';
import { useKeypairResourceUsage } from './useKeypairResourceUsage';
import { render, renderHook, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('./backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./backendai')>()),
  useResourceSlots: () => [{ cpu: 'count', mem: 'bytes' }, vi.fn()],
  useResourceSlotsDetails: () => ({
    resourceSlotsInRG: {
      cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
      mem: { human_readable_name: 'RAM', display_unit: 'GiB' },
      'cuda.device': { human_readable_name: 'GPU', display_unit: 'GPU' },
    },
  }),
}));
vi.mock('./useCurrentProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useCurrentProject')>()),
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project' }),
  useCurrentResourceGroupValue: () => 'rg',
  useCurrentResourceGroup: () => ({ name: 'rg' }),
}));
vi.mock('./useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({}),
}));

const GIB = 1024 ** 3;

const createWrapper = () => {
  const environment = createMockEnvironment();
  const resolve = (
    operation: Parameters<typeof MockPayloadGenerator.generate>[0],
  ) =>
    MockPayloadGenerator.generate(operation, {
      ResourceGroupPage: () => ({
        items: [{ id: 'node-rg', entityId: 'rg-id', name: 'rg' }],
      }),
      // No slot has a limit for `cuda.device`.
      EffectiveResourceLimits: () => ({
        assignable: [
          { slotName: 'cpu', quantity: '2' },
          { slotName: 'mem', quantity: String(4 * GIB) },
        ],
        breakdown: {
          user: {
            limits: [
              { slotName: 'cpu', quantity: '8' },
              { slotName: 'mem', quantity: String(16 * GIB) },
              { slotName: 'cuda.device', quantity: null },
            ],
            used: [
              { slotName: 'cpu', quantity: '6' },
              { slotName: 'mem', quantity: String(12 * GIB) },
              { slotName: 'cuda.device', quantity: '1' },
            ],
            assignable: [],
          },
          project: null,
          domain: { limits: [], used: [], assignable: [] },
          resourceGroup: null,
        },
      }),
    });
  // Relay drops a queued resolver by reference, so each needs its own.
  environment.mock.queueOperationResolver((operation) => resolve(operation));
  environment.mock.queueOperationResolver((operation) => resolve(operation));
  return ({ children }: { children: React.ReactNode }) => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>{children}</Suspense>
    </RelayEnvironmentProvider>
  );
};

const renderUsage = async () => {
  const { result } = renderHook(() => useKeypairResourceUsage('initial'), {
    wrapper: createWrapper(),
  });
  await waitFor(() => expect(result.current).not.toBeNull());
  return Object.fromEntries(result.current.map((row) => [row.key, row]));
};

describe('useKeypairResourceUsage', () => {
  it('reads the policy limit, not what is left to assign', async () => {
    const rows = await renderUsage();
    expect(rows.cpu).toMatchObject({ using: 6, limit: 8 });
  });

  it('shows the memory limit in GiB', async () => {
    const rows = await renderUsage();
    expect(rows.mem).toMatchObject({ using: 12, limit: 16, unit: 'GiB' });
  });

  it('leaves a slot without a limit unlimited', async () => {
    const rows = await renderUsage();
    expect(rows['cuda.device']).toMatchObject({ using: 1, limit: null });
  });
});

describe('SessionMonitorResourceUsage', () => {
  it('fills the bar by use against the limit', async () => {
    render(<SessionMonitorResourceUsage />, { wrapper: createWrapper() });

    expect(await screen.findByText('6 / 8 Core')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'CPU' })).toHaveAttribute(
      'aria-valuenow',
      '75',
    );
    expect(screen.getByText('1 GPU')).toBeInTheDocument();
  });
});
