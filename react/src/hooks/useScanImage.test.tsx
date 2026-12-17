/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useScanContainerRegistryNamespace } from './useScanImage';
import { renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

/**
 * A scan is polled by its id until it ends: `SUCCEEDED` resolves, `FAILED`
 * rejects with the failed count.
 */

const SCAN_ID = 'scan-global-id';

const setup = () => {
  const environment = createMockEnvironment();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <RelayEnvironmentProvider environment={environment}>
      {children}
    </RelayEnvironmentProvider>
  );
  const { result } = renderHook(() => useScanContainerRegistryNamespace(), {
    wrapper,
  });
  return { environment, scan: result.current };
};

const scanPayload = (state: string, failedCount = 0) => ({
  id: SCAN_ID,
  state,
  scannedCount: 1,
  skippedCount: 0,
  failedCount,
});

const operationNamed = (
  environment: ReturnType<typeof createMockEnvironment>,
  name: string,
) =>
  environment.mock
    .getAllOperations()
    .find((operation) => operation.request.node.params.name === name);

describe('useScanContainerRegistryNamespace', () => {
  it('sends the namespace id and the reference', async () => {
    const { environment, scan } = setup();
    void scan({ namespaceId: 'ns-1', reference: 'python:3.9' }).catch(
      () => undefined,
    );

    await waitFor(() =>
      expect(
        operationNamed(environment, 'useScanImageNamespaceMutation'),
      ).toBeDefined(),
    );
    expect(
      operationNamed(environment, 'useScanImageNamespaceMutation')?.request
        .variables,
    ).toEqual({ id: 'ns-1', input: { reference: 'python:3.9' } });
  });

  it('resolves without polling when the scan has already succeeded', async () => {
    const { environment, scan } = setup();
    const promise = scan({ namespaceId: 'ns-1' });

    await waitFor(() =>
      expect(
        operationNamed(environment, 'useScanImageNamespaceMutation'),
      ).toBeDefined(),
    );
    environment.mock.resolve(
      operationNamed(
        environment,
        'useScanImageNamespaceMutation',
      ) as NonNullable<ReturnType<typeof operationNamed>>,
      {
        data: {
          scanContainerRegistryNamespace: scanPayload('SUCCEEDED'),
        },
      },
    );

    await expect(promise).resolves.toMatchObject({ state: 'SUCCEEDED' });
    expect(
      operationNamed(environment, 'useScanImageStateQuery'),
    ).toBeUndefined();
  });

  it('rejects with the failed count when the scan ends FAILED', async () => {
    const { environment, scan } = setup();
    const promise = scan({ namespaceId: 'ns-1' });

    await waitFor(() =>
      expect(
        operationNamed(environment, 'useScanImageNamespaceMutation'),
      ).toBeDefined(),
    );
    environment.mock.resolve(
      operationNamed(
        environment,
        'useScanImageNamespaceMutation',
      ) as NonNullable<ReturnType<typeof operationNamed>>,
      {
        data: {
          scanContainerRegistryNamespace: scanPayload('FAILED', 2),
        },
      },
    );

    await expect(promise).rejects.toMatchObject({
      scanState: 'FAILED',
      failedCount: 2,
    });
  });

  it('rejects with the error code of a GraphQL error', async () => {
    const { environment, scan } = setup();
    const promise = scan({ namespaceId: 'ns-1' });

    await waitFor(() =>
      expect(
        operationNamed(environment, 'useScanImageNamespaceMutation'),
      ).toBeDefined(),
    );
    environment.mock.resolve(
      operationNamed(
        environment,
        'useScanImageNamespaceMutation',
      ) as NonNullable<ReturnType<typeof operationNamed>>,
      {
        data: { scanContainerRegistryNamespace: null },
        errors: [
          {
            message: 'not found',
            extensions: { code: 'image_read_not-found' },
          },
        ],
      } as never,
    );

    await expect(promise).rejects.toMatchObject({
      error_code: 'image_read_not-found',
    });
  });
});
