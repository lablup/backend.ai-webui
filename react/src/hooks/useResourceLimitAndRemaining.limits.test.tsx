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
  useResourceSlots: () => [{ cpu: 'count', mem: 'bytes' }, vi.fn()],
}));
vi.mock('./useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./useWebUIConfig')>()),
  useEffectiveLoginConfig: () => ({}),
}));

const GIB = 1024 ** 3;

const renderLimits = (imageCpuMin?: string) => {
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
            free: [{ slotName: 'cpu', quantity: '16' }],
            maxPerNode: [
              { slotName: 'cpu', quantity: '4' },
              { slotName: 'mem', quantity: String(32 * GIB) },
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
          resource_limits: [{ key: 'cpu', min: imageCpuMin }],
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
