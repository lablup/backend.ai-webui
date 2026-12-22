/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useModelStoreProject } from './useModelStoreProject';
import { renderHook, waitFor } from '@testing-library/react';
import React, { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { GraphQLResponse, OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../hooks', () => ({
  useSuspendedBackendaiClient: () => ({
    user_uuid: 'dfa9da54-4b28-432f-be29-c0d680c7a412',
  }),
}));

const MODEL_STORE_UUID = '8e32dd28-d319-4e3b-8851-ea37837699a5';
const modelStoreNode = {
  id: btoa(`ProjectV2:${MODEL_STORE_UUID}`),
  entityId: MODEL_STORE_UUID,
  basicInfo: { name: 'model-store' },
};

const renderWithPayload = async (payload: GraphQLResponse) => {
  const environment = createMockEnvironment();
  let operation: OperationDescriptor | undefined;
  environment.mock.queueOperationResolver((resolved) => {
    operation = resolved;
    return payload;
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>{children}</Suspense>
    </RelayEnvironmentProvider>
  );
  const rendered = renderHook(() => useModelStoreProject(), { wrapper });
  await waitFor(() => expect(rendered.result.current).not.toBeNull());
  return { ...rendered, operation };
};

describe('useModelStoreProject (FR-4058)', () => {
  it('sends the caller id as the only variable', async () => {
    const { operation } = await renderWithPayload({
      data: { scopedProjectsV2: { edges: [] } },
    });
    expect(operation?.request.variables).toEqual({
      userId: 'dfa9da54-4b28-432f-be29-c0d680c7a412',
    });
  });

  it('reads the user-scoped model store project', async () => {
    const { result } = await renderWithPayload({
      data: { scopedProjectsV2: { edges: [{ node: modelStoreNode }] } },
    });
    expect(result.current).toEqual({
      id: MODEL_STORE_UUID,
      name: 'model-store',
    });
  });

  it('returns nulls when the user has no model store project', async () => {
    const { result } = await renderWithPayload({
      data: { scopedProjectsV2: { edges: [] } },
    });
    expect(result.current).toEqual({ id: null, name: null });
  });
});
