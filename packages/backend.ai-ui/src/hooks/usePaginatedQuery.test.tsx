import query, {
  type BAIAdminProjectSelectPaginatedQuery,
} from '../__generated__/BAIAdminProjectSelectPaginatedQuery.graphql';
import { useLazyPaginatedQuery } from './usePaginatedQuery';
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

  it('keeps the list identity across re-renders with inline accessors', async () => {
    const { result, rerender, requestedOffsets } = setup(folders);
    await waitFor(() => expect(result.current).not.toBeNull());
    const data = result.current.paginationData;

    rerender({ fetchKey: 'first' });
    rerender({ fetchKey: 'first' });

    expect(result.current.paginationData).toBe(data);
    expect(requestedOffsets).toEqual([0]);
  });

  it('requests each page once', async () => {
    const { result, rerender, requestedOffsets } = setup(folders);
    await waitFor(() => expect(result.current).not.toBeNull());
    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toHaveLength(20),
    );
    rerender({ fetchKey: 'second' });
    await waitFor(() =>
      expect(ids(result.current.paginationData)).toEqual(folders.slice(0, 10)),
    );

    expect(requestedOffsets).toEqual([0, 10, 0]);
  });
});
