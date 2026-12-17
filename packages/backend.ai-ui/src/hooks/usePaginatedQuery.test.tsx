import query, {
  type BAIAdminProjectSelectPaginatedQuery,
} from '../__generated__/BAIAdminProjectSelectPaginatedQuery.graphql';
import {
  useLazyOffsetPageQuery,
  useLazyPaginatedQuery,
} from './usePaginatedQuery';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

type ProjectNode = { entityId: string };

const LIMIT = 10;

const setup = (initialNames: string[]) => {
  let names = initialNames;
  const requestedOffsets: number[] = [];
  const environment = createMockEnvironment();
  const queueResolver = () => {
    environment.mock.queueOperationResolver((operation) => {
      queueResolver();
      const { offset, limit } = operation.request.variables;
      requestedOffsets.push(offset);
      return {
        data: {
          adminProjectsV2: {
            count: names.length,
            edges: names.slice(offset, offset + limit).map((name) => ({
              node: {
                id: `ProjectV2:${name}`,
                entityId: name,
                basicInfo: { name },
              },
            })),
          },
        },
      };
    });
  };
  queueResolver();

  const hook = renderHook(
    ({ fetchKey }: { fetchKey: string }) =>
      useLazyPaginatedQuery<BAIAdminProjectSelectPaginatedQuery, ProjectNode>(
        query,
        { limit: LIMIT },
        { filter: {} },
        { fetchPolicy: 'network-only', fetchKey },
        {
          getTotal: (r) => r.adminProjectsV2?.count ?? undefined,
          getItem: (r) => r.adminProjectsV2?.edges?.map((edge) => edge?.node),
          getId: (item) => item?.entityId,
        },
      ),
    {
      initialProps: { fetchKey: 'first' },
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>{children}</Suspense>
        </RelayEnvironmentProvider>
      ),
    },
  );

  return {
    ...hook,
    requestedOffsets,
    setNames: (next: string[]) => {
      names = next;
    },
  };
};

const ids = (data: ProjectNode[] | undefined) =>
  (data ?? []).map((item) => item.entityId);

const folders = Array.from({ length: 25 }, (_, i) => `folder-${i + 1}`);

describe('useLazyPaginatedQuery', () => {
  it('appends the next page on loadNext', async () => {
    const { result } = setup(folders);
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 10));

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 20)),
    );
  });

  it('restarts from the first page when fetchKey changes after paging', async () => {
    const { result, rerender, requestedOffsets, setNames } = setup(folders);
    await waitFor(() => expect(result.current).not.toBeNull());
    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toHaveLength(20),
    );

    const withNewFolder = ['new-folder', ...folders];
    setNames(withNewFolder);
    requestedOffsets.length = 0;
    rerender({ fetchKey: 'second' });

    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(
        withNewFolder.slice(0, 10),
      ),
    );
    expect(requestedOffsets[0]).toBe(0);
    expect(result.current.hasNext).toBe(true);

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(
        withNewFolder.slice(0, 20),
      ),
    );
  });

  it('keeps paging after back-to-back fetchKey changes on the first page', async () => {
    const { result, rerender } = setup(folders);
    await waitFor(() => expect(result.current).not.toBeNull());

    rerender({ fetchKey: 'second' });
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 10)),
    );
    rerender({ fetchKey: 'third' });
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 10)),
    );

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 20)),
    );
  });
});

describe('useLazyOffsetPageQuery', () => {
  it('reads items and totalCount from the page and appends the next page', async () => {
    const environment = createMockEnvironment();
    const queueResolver = () => {
      environment.mock.queueOperationResolver((operation) => {
        queueResolver();
        const { offset, limit } = operation.request.variables;
        return {
          data: {
            adminProjectsV2: {
              count: folders.length,
              edges: folders.slice(offset, offset + limit).map((name) => ({
                node: { id: `ProjectV2:${name}`, entityId: name },
              })),
            },
          },
        };
      });
    };
    queueResolver();

    const { result } = renderHook(
      () =>
        useLazyOffsetPageQuery<
          BAIAdminProjectSelectPaginatedQuery,
          { id: string; entityId: string }
        >(
          query,
          { limit: LIMIT },
          { filter: {} },
          { fetchPolicy: 'network-only' },
          {
            getPage: (r) =>
              r.adminProjectsV2
                ? {
                    items: (r.adminProjectsV2.edges ?? []).map(
                      (edge) => edge?.node as { id: string; entityId: string },
                    ),
                    totalCount: r.adminProjectsV2.count ?? 0,
                  }
                : null,
          },
        ),
      {
        wrapper: ({ children }) => (
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>{children}</Suspense>
          </RelayEnvironmentProvider>
        ),
      },
    );

    await waitFor(() => expect(result.current).not.toBeNull());
    expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 10));
    expect(result.current.hasNext).toBe(true);

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 20)),
    );
    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders),
    );
    expect(result.current.hasNext).toBe(false);
  });

  it('keeps every item that has no id', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver(() => ({
      data: {
        adminProjectsV2: {
          count: 3,
          edges: ['a', 'b', 'c'].map((name) => ({
            node: { id: `ProjectV2:${name}`, entityId: name },
          })),
        },
      },
    }));

    const { result } = renderHook(
      () =>
        useLazyOffsetPageQuery<
          BAIAdminProjectSelectPaginatedQuery,
          { entityId: string }
        >(
          query,
          { limit: LIMIT },
          { filter: {} },
          { fetchPolicy: 'network-only' },
          {
            getPage: (r) => ({
              items: (r.adminProjectsV2?.edges ?? []).map((edge) => ({
                entityId: edge?.node?.entityId as string,
              })),
              totalCount: r.adminProjectsV2?.count ?? 0,
            }),
          },
        ),
      {
        wrapper: ({ children }) => (
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>{children}</Suspense>
          </RelayEnvironmentProvider>
        ),
      },
    );

    await waitFor(() => expect(result.current).not.toBeNull());
    expect(ids(result.current.paginationData)).toEqual(['a', 'b', 'c']);
  });
});
