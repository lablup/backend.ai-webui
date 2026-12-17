import {
  useBAIOffsetPageState,
  useBAIOffsetPageStateOnSearchParam,
} from './reactPaginationQueryOptions';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { V2GraphQLFilter } from 'backend.ai-ui';
import { NuqsTestingAdapter, type UrlUpdateEvent } from 'nuqs/adapters/testing';
import type { ReactNode } from 'react';

type TestOrderBy = { createdAt: 'ASC' | 'DESC' } | { name: 'ASC' | 'DESC' };

const renderOnSearchParam = (
  searchParams: string,
  onUrlUpdate?: (event: UrlUpdateEvent) => void,
) =>
  renderHook(
    () =>
      useBAIOffsetPageStateOnSearchParam<V2GraphQLFilter, TestOrderBy>({
        pageSize: 10,
        order: '-createdAt',
        orderFields: ['createdAt', 'name'],
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <NuqsTestingAdapter
          searchParams={searchParams}
          onUrlUpdate={onUrlUpdate}
          hasMemory
        >
          {children}
        </NuqsTestingAdapter>
      ),
    },
  );

describe('useBAIOffsetPageStateOnSearchParam', () => {
  it('builds v2 variables from the defaults', () => {
    const { result } = renderOnSearchParam('');
    expect(result.current.variables).toEqual({
      limit: 10,
      offset: 0,
      filter: undefined,
      orderBy: [{ createdAt: 'DESC' }],
    });
    expect(result.current.queryOptions.fetchPolicy).toBe('store-and-network');
  });

  it('turns the order and filter stored in the URL into v2 variables', () => {
    const filter = JSON.stringify({
      NOT: { name: { equals: 'a' } },
      AND: [{ state: { equals: 'READY' } }],
    });
    const { result } = renderOnSearchParam(
      `?current=3&pageSize=20&order=name&filter=${encodeURIComponent(filter)}`,
    );
    expect(result.current.variables).toEqual({
      limit: 20,
      offset: 40,
      filter: {
        NOT: [{ name: { equals: 'a' } }],
        AND: [{ state: { equals: 'READY' } }],
      },
      orderBy: [{ name: 'ASC' }],
    });
    expect(result.current.tablePaginationOption).toEqual({
      current: 3,
      pageSize: 20,
    });
  });

  it('falls back to the default order when the stored field is not sortable', () => {
    const { result } = renderOnSearchParam('?order=-status');
    expect(result.current.order).toBe('-createdAt');
    expect(result.current.variables.orderBy).toEqual([{ createdAt: 'DESC' }]);
  });

  it('returns to the first page and writes the v2 filter on setFilter', async () => {
    const onUrlUpdate = vi.fn();
    const { result } = renderOnSearchParam('?current=3', onUrlUpdate);
    await act(async () => {
      result.current.setFilter({ OR: [{ name: { equals: 'b' } }] });
    });
    expect(result.current.variables.offset).toBe(0);
    expect(result.current.variables.filter).toEqual({
      OR: [{ name: { equals: 'b' } }],
    });
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const lastUpdate: UrlUpdateEvent = onUrlUpdate.mock.lastCall?.[0];
    expect(lastUpdate.searchParams.has('current')).toBe(false);
    expect(JSON.parse(lastUpdate.searchParams.get('filter') ?? '')).toEqual({
      OR: [{ name: { equals: 'b' } }],
    });
  });

  it('switches to network-only after updateFetchKey', async () => {
    const { result } = renderOnSearchParam('');
    await act(async () => {
      result.current.updateFetchKey();
    });
    expect(result.current.queryOptions.fetchPolicy).toBe('network-only');
    expect(result.current.queryOptions.fetchKey).toBe(result.current.fetchKey);
  });
});

describe('useBAIOffsetPageState', () => {
  it('keeps the page, order and filter in component state', () => {
    const { result } = renderHook(() =>
      useBAIOffsetPageState<V2GraphQLFilter, TestOrderBy>({
        pageSize: 5,
        order: 'name',
        orderFields: ['createdAt', 'name'],
      }),
    );
    act(() => result.current.setTablePaginationOption({ current: 2 }));
    expect(result.current.variables).toEqual({
      limit: 5,
      offset: 5,
      filter: undefined,
      orderBy: [{ name: 'ASC' }],
    });
    act(() => result.current.setOrder('-created_at'));
    expect(result.current.variables.offset).toBe(0);
    expect(result.current.variables.orderBy).toEqual([{ createdAt: 'DESC' }]);
  });
});
