import { useScopedImagePages } from './BAIScopedImageSelect';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const LIMIT = 20;
const publicNames = Array.from({ length: 25 }, (_, i) => `pub-${i}`);
const scopedNames = Array.from({ length: 25 }, (_, i) => `proj-${i}`);

const toItems = (names: string[], offset: number) =>
  names.slice(offset, offset + LIMIT).map((name) => ({
    id: `Image:${name}`,
    entityId: name,
    name,
    architecture: 'x86_64',
  }));

const setup = () => {
  const environment = createMockEnvironment();
  const queueResolver = () => {
    environment.mock.queueOperationResolver((operation) => {
      queueResolver();
      const { publicOffset, scopedOffset } = operation.request.variables;
      return {
        data: {
          publicImages: {
            totalCount: publicNames.length,
            items: toItems(publicNames, publicOffset),
          },
          scopedImages: {
            totalCount: scopedNames.length,
            items: toItems(scopedNames, scopedOffset),
          },
        },
      };
    });
  };
  queueResolver();
  return renderHook(
    () =>
      useScopedImagePages({
        filter: {},
        namespaceIds: ['ns-1'],
        skipScoped: false,
        fetchPolicy: 'network-only',
        fetchKey: 'first',
      }),
    {
      wrapper: ({ children }) => (
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>{children}</Suspense>
        </RelayEnvironmentProvider>
      ),
    },
  );
};

const names = (data: Array<{ name: string }> | undefined) =>
  data?.map((item) => item.name);

describe('useScopedImagePages', () => {
  it('reads the public images to the end, then the project images, appending each page', async () => {
    const { result } = setup();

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
});
