/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useAppTargetNames } from './useAppTargetNames';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { renderHook, waitFor } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

// The server refuses a `limit` over 100.
const renderNames = (count: number) => {
  const environment = createMockEnvironment();
  const asked: string[][] = [];
  const resolve = (operation: OperationDescriptor) => {
    const { variables, node } = operation.request;
    const isOwn = node.params.name === 'useAppTargetNamesOwnQuery';
    const ids: string[] = isOwn ? variables.deploymentIds : variables.ids;
    const limit = isOwn ? variables.deploymentLimit : variables.limit;
    if (limit > 100) return new Error('limit over 100');
    if (isOwn) return { data: { myDeployments: { items: [] } } };
    asked.push(ids);
    return {
      data: {
        scopedDeployments: {
          items: ids.map((id) => ({ entityId: id, name: `name of ${id}` })),
        },
      },
    };
  };
  // A function of its own each: the mock drops every copy of one it used.
  for (let i = 0; i < 20; i++)
    environment.mock.queueOperationResolver(((op: OperationDescriptor) =>
      resolve(op)) as never);
  const targetsOf = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      entityType: 'deployment',
      entityId: `target-${String(i).padStart(3, '0')}`,
    }));
  const queryClient = new QueryClient();
  const hook = renderHook(
    ({ n }) => useAppTargetNames('project-1', targetsOf(n)),
    {
      initialProps: { n: count },
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>
          <RelayEnvironmentProvider environment={environment}>
            {children}
          </RelayEnvironmentProvider>
        </QueryClientProvider>
      ),
    },
  );
  return { ...hook, asked };
};

describe('useAppTargetNames', () => {
  it('names more than 100 targets, asked 100 or fewer at a time', async () => {
    const { result, asked } = renderNames(150);

    await waitFor(() =>
      expect(result.current.names?.['target-149']).toBe('name of target-149'),
    );
    expect(result.current.names?.['target-000']).toBe('name of target-000');
    expect(asked.map((ids) => ids.length)).toEqual([100, 50]);
  });

  it('asks only the names not read yet once over 100 targets', async () => {
    const { result, rerender, asked } = renderNames(100);
    await waitFor(() =>
      expect(result.current.names?.['target-099']).toBeDefined(),
    );

    rerender({ n: 110 });

    await waitFor(() =>
      expect(result.current.names?.['target-109']).toBeDefined(),
    );
    expect(result.current.names?.['target-000']).toBeDefined();
    expect(asked.map((ids) => ids.length)).toEqual([100, 10]);
  });
});
