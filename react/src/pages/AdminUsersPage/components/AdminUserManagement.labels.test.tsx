/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { AdminUserManagementQuery as QueryType } from '../../../__generated__/AdminUserManagementQuery.graphql';
import AdminUserManagement from './AdminUserManagement';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider, type PreloadedQuery } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/** Labels edited in the user's detail reach the row behind it once it closes. */

const viewer = vi.hoisted(() => ({
  isSuperAdmin: false,
  isDomainAdmin: false,
}));

// The mock environment answers a lazy query, not a preloaded one.
vi.mock('react-relay', async (importOriginal) => {
  const relay = await importOriginal<typeof import('react-relay')>();
  return {
    ...relay,
    usePreloadedQuery: (
      query: Parameters<typeof relay.useLazyLoadQuery>[0],
      ref: { variables: object },
    ) => relay.useLazyLoadQuery(query, ref.variables),
  };
});
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../hooks', () => ({
  useCurrentDomainValue: () => 'default',
  useSuspendedBackendaiClient: () => ({
    is_superadmin: viewer.isSuperAdmin,
    user_uuid: 'self',
  }),
}));
vi.mock('../../../hooks/useActAsSupport', () => ({
  useActAsSupport: () => false,
}));
vi.mock('../../../hooks/useIsDomainAdmin', () => ({
  useIsDomainAdmin: () => viewer.isDomainAdmin,
}));
vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [{}, vi.fn()],
}));
vi.mock('../../../hooks/useUnblockUserLogin', () => ({
  useUnblockUserLogin: () => vi.fn(),
}));
vi.mock('./WebMCPAdminUserTools', () => ({
  WebMCPAdminUserTools: () => null,
}));
vi.mock('./UserInfoModal', () => ({
  default: ({
    open,
    onRequestClose,
  }: {
    open: boolean;
    onRequestClose: () => void;
  }) => (open ? <button onClick={onRequestClose}>close detail</button> : null),
}));

const labels = (value: string) => ({
  items: [{ id: 'label-1', fieldId: 'field-1', key: 'env', value }],
});

describe('AdminUserManagement user detail', () => {
  // jsdom measures 0 wide, which folds every row action into the More menu.
  beforeAll(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  });

  it('reads only that row again when closed', async () => {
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
                __typename: 'User',
                id: 'row-1',
                entityLabels: labels('new'),
              },
            },
          };
        }
        return MockPayloadGenerator.generate(operation, {
          UserPage: () => ({
            totalCount: 1,
            items: [
              {
                id: 'row-1',
                entityId: 'member',
                email: 'member@example.com',
                state: 'READY',
                desiredState: null,
                allowedClientIps: [],
                entityLabels: labels('old'),
              },
            ],
          }),
        });
      });
    };
    resolve();
    const queryClient = new QueryClient();
    queryClient.setQueryData(['bai', 'entityTypes'], ['user']);
    const queryRef = {
      variables: {
        scope: { domainIds: ['domain-id'] },
        limit: 10,
        offset: 0,
        filter: { isActive: true },
      },
    } as unknown as PreloadedQuery<QueryType>;
    render(
      <QueryClientProvider client={queryClient}>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <AdminUserManagement
              queryRef={queryRef}
              listState={{
                status: 'ACTIVE',
                filter: null,
                order: null,
                current: 1,
                pageSize: 10,
              }}
              onReload={vi.fn()}
            />
          </Suspense>
        </RelayEnvironmentProvider>
      </QueryClientProvider>,
    );
    await userEvent.click(await screen.findByTestId('bai-name-action-info'));
    expect(screen.getByText('env=old')).toBeInTheDocument();
    const before = operations.length;

    await userEvent.click(screen.getByRole('button', { name: 'close detail' }));

    expect(await screen.findByText('env=new')).toBeInTheDocument();
    expect(operations.slice(before)).toEqual([
      { name: 'useReloadEntityLabelsQuery', variables: { id: 'row-1' } },
    ]);
  });
});
