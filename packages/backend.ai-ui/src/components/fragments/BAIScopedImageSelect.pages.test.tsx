import { useScopedImagePages } from './BAIScopedImageSelect';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const LIMIT = 20;

const makeNames = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${prefix}-${i}`);

const toItems = (names: string[], offset: number) =>
  names.slice(offset, offset + LIMIT).map((name) => ({
    id: `Image:${name}`,
    entityId: name,
    name,
    architecture: 'x86_64',
  }));

interface HookProps {
  filter: Record<string, unknown>;
  skipScoped: boolean;
}

const setup = ({
  publicCount = 25,
  scopedCount = 25,
  initialProps = { filter: {}, skipScoped: false },
}: {
  publicCount?: number;
  scopedCount?: number;
  initialProps?: HookProps;
} = {}) => {
  const publicNames = makeNames('pub', publicCount);
  const scopedNames = makeNames('proj', scopedCount);
  const environment = createMockEnvironment();
  const requestedOffsets: Array<[number, number]> = [];
  const queueResolver = () => {
    environment.mock.queueOperationResolver((operation) => {
      queueResolver();
      const { publicOffset, scopedOffset } = operation.request.variables;
      requestedOffsets.push([publicOffset, scopedOffset]);
      return {
        data: {
          publicImages: {
            totalCount: publicNames.length,
            items: toItems(publicNames, publicOffset),
          },
          scopedImages: operation.request.variables.skipScoped
            ? null
            : {
                totalCount: scopedNames.length,
                items: toItems(scopedNames, scopedOffset),
              },
        },
      };
    });
  };
  queueResolver();
  const hook = renderHook(
    ({ filter, skipScoped }: HookProps) =>
      useScopedImagePages({
        filter,
        namespaceIds: ['ns-1'],
        skipScoped,
        fetchPolicy: 'network-only',
        fetchKey: 'first',
      }),
    {
      initialProps,
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>{children}</Suspense>
        </RelayEnvironmentProvider>
      ),
    },
  );
  return { ...hook, publicNames, scopedNames, requestedOffsets };
};

const names = (data: Array<{ name: string }> | undefined) =>
  data?.map((item) => item.name);

describe('useScopedImagePages', () => {
  it('reads the public images to the end, then the project images, appending each page', async () => {
    const { result, publicNames, scopedNames } = setup();

    await waitFor(() => expect(result.current).not.toBeNull());
    expect(names(result.current.paginationData)).toEqual(
      publicNames.slice(0, LIMIT),
    );
    expect(result.current.hasNext).toBe(true);

    // The page that ends the public list also starts the project list.
    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(names(result.current.paginationData)).toEqual([
        ...publicNames,
        ...scopedNames.slice(0, LIMIT),
      ]),
    );
    expect(result.current.hasNext).toBe(true);

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(names(result.current.paginationData)).toEqual([
        ...publicNames,
        ...scopedNames,
      ]),
    );
    expect(result.current.hasNext).toBe(false);
    expect(result.current.paginationData?.map((item) => item.isPublic)).toEqual(
      [...publicNames.map(() => true), ...scopedNames.map(() => false)],
    );
  });

  it('starts over from the first page when the filter changes', async () => {
    const { result, rerender, publicNames, requestedOffsets } = setup();

    await waitFor(() => expect(result.current).not.toBeNull());
    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(result.current.paginationData?.length).toBeGreaterThan(LIMIT),
    );

    requestedOffsets.length = 0;
    rerender({ filter: { name: { contains: 'pub' } }, skipScoped: false });

    await waitFor(() =>
      expect(names(result.current.paginationData)).toEqual(
        publicNames.slice(0, LIMIT),
      ),
    );
    expect(requestedOffsets[0]).toEqual([0, 0]);
    expect(result.current.hasNext).toBe(true);
  });

  it('lists the project images when there is no public image', async () => {
    const { result, scopedNames } = setup({ publicCount: 0 });

    await waitFor(() => expect(result.current).not.toBeNull());
    expect(names(result.current.paginationData)).toEqual(
      scopedNames.slice(0, LIMIT),
    );
    expect(result.current.hasNext).toBe(true);

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(names(result.current.paginationData)).toEqual(scopedNames),
    );
    expect(result.current.hasNext).toBe(false);
  });

  it('lists only the public images when the scope reaches no namespace', async () => {
    const { result, publicNames } = setup({
      initialProps: { filter: {}, skipScoped: true },
    });

    await waitFor(() => expect(result.current).not.toBeNull());
    expect(names(result.current.paginationData)).toEqual(
      publicNames.slice(0, LIMIT),
    );

    act(() => result.current.loadNext());
    await waitFor(() =>
      expect(names(result.current.paginationData)).toEqual(publicNames),
    );
    expect(result.current.hasNext).toBe(false);
  });

  it('moves on to the project images when the public images fill exactly one page', async () => {
    const { result, publicNames, scopedNames } = setup({
      publicCount: LIMIT,
      scopedCount: 5,
    });

    await waitFor(() => expect(result.current).not.toBeNull());
    // The public list ends on this page, so the project images follow at once.
    expect(names(result.current.paginationData)).toEqual([
      ...publicNames,
      ...scopedNames,
    ]);
    expect(result.current.hasNext).toBe(false);
  });
});
