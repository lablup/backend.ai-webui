/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import type { Image } from '../components/ImageEnvironmentSelectFormItems';
import { useResourceLimitAndRemaining } from './useResourceLimitAndRemaining';
import { renderHook, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./backendai')>()),
  useResourceSlots: () => [
    {
      cpu: 'count',
      mem: 'bytes',
      'cuda.mem': 'bytes',
      'cuda.device': 'count',
      'cuda.shares': 'count',
    },
    vi.fn(),
  ],
}));
vi.mock('./useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({
    maxCUDADevicesPerContainer: 16,
    maxCUDASharesPerContainer: 16,
  }),
}));

const GIB = 1024 ** 3;

const ACCELERATORS = [
  { slotName: 'cuda.mem', quantity: String(80 * GIB) },
  { slotName: 'cuda.device', quantity: '20' },
  { slotName: 'cuda.shares', quantity: '2.5' },
];

const renderLimits = (imageCpuMin?: string, imageGpuMemMin?: string) => {
  const environment = createMockEnvironment();
  const resolve = (
    operation: Parameters<typeof MockPayloadGenerator.generate>[0],
  ) =>
    MockPayloadGenerator.generate(operation, {
      ResourceGroupPage: () => ({
        items: [{ id: 'node-rg', entityId: 'rg-id', name: 'rg' }],
      }),
      EffectiveResourceLimits: () => ({
        // The user's limit is 8 cores and 6 are used.
        assignable: [{ slotName: 'cpu', quantity: '2' }],
        breakdown: {
          user: {
            limits: [{ slotName: 'cpu', quantity: '8' }],
            used: [{ slotName: 'cpu', quantity: '6' }],
            assignable: [{ slotName: 'cpu', quantity: '2' }],
          },
          project: null,
          domain: { limits: [], used: [], assignable: [] },
          resourceGroup: {
            capacity: [],
            used: [],
            free: [{ slotName: 'cpu', quantity: '16' }, ...ACCELERATORS],
            maxPerNode: [
              { slotName: 'cpu', quantity: '4' },
              { slotName: 'mem', quantity: String(32 * GIB) },
              ...ACCELERATORS,
            ],
          },
        },
      }),
    });
  environment.mock.queueOperationResolver((operation) => resolve(operation));
  environment.mock.queueOperationResolver((operation) => resolve(operation));
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>{children}</Suspense>
    </RelayEnvironmentProvider>
  );
  return renderHook(
    () =>
      useResourceLimitAndRemaining({
        currentProjectId: 'project-id',
        currentResourceGroup: 'rg',
        currentImage: {
          resource_limits: [
            { key: 'cpu', min: imageCpuMin },
            { key: 'cuda.mem', min: imageGpuMemMin },
          ],
        } as unknown as Image,
      }),
    { wrapper },
  );
};

describe('useResourceLimitAndRemaining', () => {
  it('caps a session at what the scopes still assign, below maxPerNode', async () => {
    const { result } = renderLimits();
    await waitFor(() => expect(result.current).not.toBeNull());
    // user limit 8, used 6 -> assignable 2; maxPerNode 4 -> the cap is 2.
    expect(result.current?.[0].resourceLimits.cpu?.max).toBe(2);
    expect(result.current?.[0].remaining.cpu).toBe(2);
  });

  it('caps GPU memory by the server in GiB, not by the device-count cap', async () => {
    const { result } = renderLimits();
    await waitFor(() => expect(result.current).not.toBeNull());
    const [{ resourceLimits, remaining }] = result.current!;
    expect(resourceLimits.accelerators['cuda.mem']?.max).toBe(80);
    expect(remaining.accelerators['cuda.mem']).toBe(80);
    expect(resourceLimits.accelerators['cuda.device']?.max).toBe(16);
    expect(resourceLimits.accelerators['cuda.shares']?.max).toBe(2.5);
    expect(remaining.accelerators['cuda.device']).toBe(20);
    expect(remaining.accelerators['cuda.shares']).toBe(2.5);
  });

  it.each([
    [undefined, 0],
    ['2g', 2],
    [String(2 * GIB), 2],
  ])('reads the GPU memory minimum %s of an image as %s', async (min, gib) => {
    const { result } = renderLimits(undefined, min);
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(
      result.current?.[0].resourceLimits.accelerators['cuda.mem']?.min,
    ).toBe(gib);
  });

  it('caps a session at maxPerNode when the scopes limit the slot no further', async () => {
    const { result } = renderLimits();
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(result.current?.[0].resourceLimits.mem?.max).toBe('32g');
  });

  it.each([
    [undefined, 1],
    ['0', 1],
    ['2', 2],
  ])('takes %s as the image CPU minimum and yields %i', async (min, floor) => {
    const { result } = renderLimits(min);
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(result.current?.[0].resourceLimits.cpu?.min).toBe(floor);
  });
});
