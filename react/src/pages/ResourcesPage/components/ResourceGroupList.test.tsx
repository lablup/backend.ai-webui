/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupListQuery as ResourceGroupListQueryType } from '../../../__generated__/ResourceGroupListQuery.graphql';
import { BAIApp } from '../../../app-shim';
import ResourceGroupList, { ResourceGroupListQuery } from './ResourceGroupList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, useEffect } from 'react';
import { RelayEnvironmentProvider, useQueryLoader } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

const testState = vi.hoisted(() => ({
  isSuperadmin: false,
  sftpProxyMap: {} as Record<string, unknown>,
}));

vi.mock('../../../hooks', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      _config: { domainName: 'default' },
      is_superadmin: testState.isSuperadmin,
      isManagerVersionCompatibleWith: () => true,
    }),
  };
});

vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

vi.mock('../../../hooks/useSFTPResourceGroups', async (importOriginal) => {
  const originalModule =
    await importOriginal<
      typeof import('../../../hooks/useSFTPResourceGroups')
    >();
  return {
    ...originalModule,
    useSFTPProxyResourceGroupsQuery: () => testState.sftpProxyMap,
  };
});

beforeEach(() => {
  testState.isSuperadmin = false;
  testState.sftpProxyMap = {
    data: {},
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(() => Promise.resolve()),
  };
});

// The drawer reports a saved edit through `onRequestRefetch`; the stub stands
// in for its setting modal closing with success.
vi.mock('./ResourceGroupDetailDrawer', async () => {
  const React = await import('react');
  return {
    default: (props: { open?: boolean; onRequestRefetch?: () => void }) =>
      props.open
        ? React.createElement(
            'button',
            { onClick: () => props.onRequestRefetch?.() },
            'save-in-drawer',
          )
        : null,
  };
});
vi.mock('./ResourceGroupSettingModal', () => ({ default: () => null }));
vi.mock('./UpdateResourceGroupsModal', () => ({ default: () => null }));

const listPayload = (
  operation: OperationDescriptor,
  rows: Array<{ description: string; isActive: boolean }>,
) =>
  MockPayloadGenerator.generate(operation, {
    ResourceGroupConnection: () => ({
      count: rows.length,
      edges: rows.map(({ description, isActive }) => ({
        node: {
          id: 'UmVzb3VyY2VHcm91cDpyZy1h',
          entityId: '00000000-0000-0000-0000-000000000001',
          name: 'rg-a',
          status: { isActive, isPublic: true, isDefault: false },
          metadata: { description, createdAt: null },
        },
      })),
    }),
  });

const findOperation = (environment: RelayMockEnvironment, name: string) =>
  environment.mock
    .getAllOperations()
    .find((operation) => operation.request.node.params.name === name);

/** Stand-in for the page, which owns the query loader. */
const PreloadedResourceGroupList = () => {
  const [queryRef, loadQuery] = useQueryLoader<ResourceGroupListQueryType>(
    ResourceGroupListQuery,
  );
  useEffect(() => {
    loadQuery({
      limit: 10,
      offset: 0,
      filter: { isActive: true },
      orderBy: null,
    });
  }, [loadQuery]);
  return queryRef ? (
    <ResourceGroupList queryRef={queryRef} onReload={loadQuery} />
  ) : null;
};

const renderList = (environment: RelayMockEnvironment) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RelayEnvironmentProvider environment={environment}>
        <BAIApp>
          <Suspense fallback={null}>
            <PreloadedResourceGroupList />
          </Suspense>
        </BAIApp>
      </RelayEnvironmentProvider>
    </QueryClientProvider>,
  );

const resolveListQuery = async (
  environment: RelayMockEnvironment,
  rows: Array<{ description: string; isActive: boolean }>,
) => {
  let operation: OperationDescriptor | undefined;
  await waitFor(() => {
    operation = findOperation(environment, 'ResourceGroupListQuery');
    expect(operation).toBeDefined();
  });
  await act(async () => {
    environment.mock.resolve(operation!, listPayload(operation!, rows));
  });
};

describe('ResourceGroupList refresh after a change', () => {
  it('refetches the list after a group is deactivated', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    renderList(environment);
    await resolveListQuery(environment, [
      { description: 'group a', isActive: true },
    ]);
    expect(await screen.findByText('group a')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'resourceGroup.Deactivate' }),
    );
    const confirmButtons = await screen.findAllByRole('button', {
      name: 'resourceGroup.Deactivate',
    });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    let mutation: OperationDescriptor | undefined;
    await waitFor(() => {
      mutation = findOperation(environment, 'ResourceGroupListUpdateMutation');
      expect(mutation).toBeDefined();
    });
    await act(async () => {
      environment.mock.resolve(
        mutation!,
        MockPayloadGenerator.generate(mutation!, {
          ResourceGroup: () => ({
            id: 'UmVzb3VyY2VHcm91cDpyZy1h',
            status: { isActive: false },
          }),
        }),
      );
    });

    await resolveListQuery(environment, []);
    await waitFor(() =>
      expect(screen.queryByText('group a')).not.toBeInTheDocument(),
    );
  });

  it('refetches the list after the drawer saves an edit', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    renderList(environment);
    await resolveListQuery(environment, [
      { description: 'old description', isActive: true },
    ]);

    await user.click(await screen.findByRole('button', { name: 'rg-a' }));
    await user.click(await screen.findByText('save-in-drawer'));

    await resolveListQuery(environment, [
      { description: 'new description', isActive: true },
    ]);
    expect(await screen.findByText('new description')).toBeInTheDocument();
  });
});

describe('ResourceGroupList SFTP storage proxy column (superadmin)', () => {
  beforeEach(() => {
    testState.isSuperadmin = true;
  });

  it("shows each group's proxies from the map", async () => {
    testState.sftpProxyMap = {
      ...testState.sftpProxyMap,
      data: { local: ['rg-a'], 'nfs-1': ['rg-b'] },
    };
    const environment = createMockEnvironment();
    renderList(environment);
    await resolveListQuery(environment, [
      { description: 'group a', isActive: true },
    ]);

    expect(await screen.findByText('local')).toBeInTheDocument();
    expect(screen.queryByText('nfs-1')).not.toBeInTheDocument();
  });

  it('marks the cell with an error icon, not "-", when the map fails', async () => {
    testState.sftpProxyMap = {
      ...testState.sftpProxyMap,
      data: undefined,
      isError: true,
      error: { message: 'etcd unavailable' },
    };
    const environment = createMockEnvironment();
    renderList(environment);
    await resolveListQuery(environment, [
      { description: 'group a', isActive: true },
    ]);

    expect(
      await screen.findByRole('button', {
        name: /storageProxy\.SFTPStorageProxiesLoadFailedTooltip/,
      }),
    ).toBeInTheDocument();
  });

  it('refetches the map with the list refresh, including the one from the drawer', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    renderList(environment);
    await resolveListQuery(environment, [
      { description: 'group a', isActive: true },
    ]);
    const refetch = testState.sftpProxyMap.refetch as ReturnType<typeof vi.fn>;

    await user.click(
      screen.getByRole('button', {
        name: /BAIFetchKeyButton\.Refresh|^Refresh$/,
      }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);

    await user.click(await screen.findByRole('button', { name: 'rg-a' }));
    await user.click(await screen.findByText('save-in-drawer'));
    expect(refetch).toHaveBeenCalledTimes(2);
  });
});
