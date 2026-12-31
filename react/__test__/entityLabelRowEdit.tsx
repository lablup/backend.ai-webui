/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { expect, vi } from 'vitest';

const label = (id: string, key: string, value: string) => ({
  id,
  fieldId: `field-${id}`,
  key,
  value,
});

const rows = [
  {
    id: 'row-1',
    entityId: 'entity-1',
    name: 'first',
    email: 'first@example.com',
    scopeType: 'PROJECT',
    allowedClientIps: [],
    deploymentDefaults: { ingressFrontends: null, replicaCount: 1 },
    entityLabels: { items: [label('label-1', 'env', 'one')] },
  },
  {
    id: 'row-2',
    entityId: 'entity-2',
    name: 'second',
    email: 'second@example.com',
    scopeType: 'PROJECT',
    allowedClientIps: [],
    deploymentDefaults: { ingressFrontends: null, replicaCount: 1 },
    entityLabels: { items: [label('label-2', 'env', 'two')] },
  },
];

const renderTable = (table: ReactNode) => {
  const environment = createMockEnvironment();
  const queryClient = new QueryClient();
  // The labelable entity types are fetched once per page load, not per table.
  queryClient.setQueryData(
    ['bai', 'entityTypes'],
    ['user', 'deployment_preset', 'role', 'role_preset'],
  );
  render(
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>{table}</Suspense>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );
  return environment;
};

const pendingNames = (
  environment: ReturnType<typeof createMockEnvironment>,
): string[] =>
  environment.mock
    .getAllOperations()
    .map((operation) => operation.fragment.node.name);

/**
 * Edits the first row's labels of a table and checks that the list query carried
 * them and that only that row is read again.
 */
export const expectRowLabelEdit = async ({
  table,
  typeName,
  pageTypeName,
}: {
  table: ReactNode;
  typeName: string;
  pageTypeName: string;
}) => {
  // jsdom reports 0px, which would move every row action into the overflow menu.
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    value: 800,
  });
  const user = userEvent.setup();
  const environment = renderTable(table);

  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        [pageTypeName]: () => ({ items: rows }),
      }),
    );
  });

  expect(screen.getByText('env=one')).toBeInTheDocument();
  expect(screen.getByText('env=two')).toBeInTheDocument();
  expect(pendingNames(environment)).toEqual([]);

  await user.click(screen.getAllByRole('button', { name: /Edit labels/ })[0]);
  const value = await screen.findByRole('textbox', { name: 'Value 1' });
  await user.clear(value);
  await user.type(value, 'changed');
  await user.click(screen.getByRole('button', { name: 'Save' }));

  await vi.waitFor(() =>
    expect(pendingNames(environment)).toEqual([
      'BAIEntityLabelSettingModalSetMutation',
    ]),
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation({
      data: {
        partialBulkSetEntityLabel: {
          successes: [{ id: 'label-1', key: 'env', value: 'changed' }],
          failed: [],
        },
      },
    });
  });

  await vi.waitFor(() =>
    expect(pendingNames(environment)).toEqual(['useReloadEntityLabelsQuery']),
  );
  const reload = environment.mock.getMostRecentOperation();
  expect(reload.request.variables).toEqual({ id: 'row-1' });
  await act(async () => {
    environment.mock.resolve(reload, {
      data: {
        node: {
          __typename: typeName,
          id: 'row-1',
          entityLabels: {
            items: [
              label('label-1', 'env', 'changed'),
              label('label-3', 'team', 'ml'),
            ],
          },
        },
      },
    });
  });

  expect(await screen.findByText('team=ml')).toBeInTheDocument();
  expect(screen.getByText('env=changed')).toBeInTheDocument();
  expect(screen.getByText('env=two')).toBeInTheDocument();
  expect(screen.queryByText('env=one')).not.toBeInTheDocument();
  expect(pendingNames(environment)).toEqual([]);
};
