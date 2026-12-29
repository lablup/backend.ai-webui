/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import RBACManagementPage from './RBACManagementPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** Labels edited in a detail drawer reach the row behind it once it closes. */

vi.mock('../../hooks/useHiddenColumnKeysSetting', () => ({
  useHiddenColumnKeysSetting: () => [[], () => {}],
}));

// The drawers' bodies have their own data needs; only closing them matters here.
const Drawer = vi.hoisted(
  () =>
    ({ open, onClose }: { open: boolean; onClose: () => void }) =>
      open ? <button onClick={onClose}>close detail</button> : null,
);
vi.mock('./components/RoleDetailDrawerV2', () => ({ default: Drawer }));
vi.mock('./components/RolePresetDetailDrawer', () => ({ default: Drawer }));
vi.mock('./components/RoleFormModal', () => ({ default: () => null }));

const ROLE_ID = '11111111-1111-4111-8111-111111111111';

const labels = (value: string) => ({
  items: [{ id: 'label-1', fieldId: 'field-1', key: 'env', value }],
});

const renderPage = (searchParams: string, typeName: string) => {
  const environment = createMockEnvironment();
  const operations: Array<{ name: string; variables: object }> = [];
  const resolve = () => {
    environment.mock.queueOperationResolver((operation) => {
      const name = operation.request.node.params.name;
      operations.push({ name, variables: operation.request.variables });
      resolve();
      if (name === 'useReloadEntityLabelsQuery') {
        return {
          data: {
            node: {
              __typename: typeName,
              id: 'row-1',
              entityLabels: labels('new'),
            },
          },
        };
      }
      const page = {
        items: [
          {
            id: 'row-1',
            entityId: ROLE_ID,
            name: 'listed-row',
            scopeType: 'PROJECT',
            entityLabels: labels('old'),
          },
        ],
        totalCount: 1,
      };
      return MockPayloadGenerator.generate(operation, {
        Query: () => ({ adminRoles: page, adminRolePresets: page }),
      });
    });
  };
  resolve();
  const queryClient = new QueryClient();
  queryClient.setQueryData(['bai', 'entityTypes'], ['role', 'role_preset']);
  const page = (params: string) => (
    <QueryClientProvider client={queryClient}>
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter>
          <NuqsTestingAdapter searchParams={params} hasMemory>
            <Suspense fallback={null}>
              <RBACManagementPage />
            </Suspense>
          </NuqsTestingAdapter>
        </MemoryRouter>
      </RelayEnvironmentProvider>
    </QueryClientProvider>
  );
  const { rerender } = render(page(searchParams));
  return {
    operations,
    // What browser Back does: the URL changes without the drawer asking.
    goBack: (params: string) => rerender(page(params)),
  };
};

describe.each([
  ['role', 'Role', '', `roleDetail=${ROLE_ID}`, 'RBACManagementPageQuery'],
  [
    'role preset',
    'RolePreset',
    'tab=presets',
    'presetDetail=row-1',
    'RolePresetListTabQuery',
  ],
])('%s detail', (_name, typeName, tab, detail, listQuery) => {
  it.each(['its close button', 'browser Back'])(
    'reads only that row again when closed by %s',
    async (how) => {
      const { operations, goBack } = renderPage(`?${tab}&${detail}`, typeName);
      const close = await screen.findByRole('button', { name: 'close detail' });
      expect(screen.getByText('env=old')).toBeInTheDocument();
      const before = operations.length;

      if (how === 'browser Back') goBack(`?${tab}`);
      else await userEvent.click(close);

      expect(await screen.findByText('env=new')).toBeInTheDocument();
      await waitFor(() =>
        expect(operations.slice(before)).toEqual([
          { name: 'useReloadEntityLabelsQuery', variables: { id: 'row-1' } },
        ]),
      );
      expect(operations.filter((o) => o.name === listQuery)).toHaveLength(1);
    },
  );
});
