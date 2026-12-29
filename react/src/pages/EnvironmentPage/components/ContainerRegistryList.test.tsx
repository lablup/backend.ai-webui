/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import ContainerRegistryList from './ContainerRegistryList';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message: { success: vi.fn(), error: vi.fn() } }) },
}));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({ upsertNotification: vi.fn() }),
}));
vi.mock('../../../hooks/backendai', () => ({
  useCurrentUserInfo: () => [{ domainId: 'domain-id' }],
}));
vi.mock('../../../hooks/useHiddenColumnKeysSetting', () => ({
  useHiddenColumnKeysSetting: () => [[], vi.fn()],
}));
vi.mock('../../../hooks/useScanImage', () => ({
  useScanContainerRegistryNamespace: () => vi.fn(),
  useDescribeScanImageError: () => vi.fn(),
}));
vi.mock('../../../components/ContainerRegistryCredentialModal', () => ({
  default: () => null,
}));
const mockNamespaceModalProps = vi.hoisted(() => vi.fn());
vi.mock('../../../components/ContainerRegistryNamespaceModal', () => ({
  default: (props: unknown) => {
    mockNamespaceModalProps(props);
    return null;
  },
}));
vi.mock('../../../components/ContainerRegistryServerModal', () => ({
  default: () => null,
}));
vi.mock('../../../components/TableColumnsSettingModal', () => ({
  default: () => null,
}));

const renderList = async (
  serverDesiredState: 'PURGED' | null,
  { searchParams = '' } = {},
) => {
  const environment = createMockEnvironment();
  const operations: Array<{ name: string; variables: unknown }> = [];
  const answer = () =>
    environment.mock.queueOperationResolver((operation) => {
      operations.push({
        name: operation.request.node.params.name,
        variables: operation.request.variables,
      });
      answer();
      // The server has deleted the row by the time the polling asks.
      if (operation.request.node.params.name.endsWith('PurgingQuery')) {
        return { data: { nodes: [null] } };
      }
      return MockPayloadGenerator.generate(operation, {
        ContainerRegistryNamespacePage: () => ({
          totalCount: 1,
          items: [
            {
              id: 'Namespace:1',
              entityId: 'n1',
              namespace: 'team',
              state: 'READY',
              desiredState: null,
              registry: {
                id: 'Registry:1',
                entityId: 'r1',
                registryName: 'harbor',
                state: 'READY',
                desiredState: serverDesiredState,
              },
            },
          ],
        }),
      });
    });
  answer();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={searchParams} hasMemory>
        <Suspense fallback={null}>
          <ContainerRegistryList />
        </Suspense>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  await screen.findAllByText('harbor');
  return { environment, operations };
};

describe('ContainerRegistryList purge', () => {
  beforeAll(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  });

  it('asks for the rows the worker is purging too', async () => {
    const { operations } = await renderList(null);

    expect(
      operations.find(({ name }) => name === 'ContainerRegistryListQuery')
        ?.variables,
    ).toMatchObject({
      filter: { state: { in: ['READY', 'PURGING'] } },
    });
  });

  it('marks the namespaces of a server being purged and reads them again', async () => {
    const { operations } = await renderList('PURGED');

    expect(screen.getByText('general.Deleting')).toBeInTheDocument();
    expect(screen.queryByTestId('bai-name-action-delete')).toBeNull();
    expect(screen.getByRole('switch')).toHaveAttribute('aria-disabled', 'true');
    await waitFor(
      () =>
        expect(
          operations.find(
            ({ name }) => name === 'ContainerRegistryListPurgingQuery',
          )?.variables,
        ).toEqual({ ids: ['Namespace:1'] }),
      { timeout: 3000 },
    );
  });

  it('asks for nothing while no row is being purged', async () => {
    const { operations } = await renderList(null);
    const before = operations.length;

    await act(() => new Promise((resolve) => setTimeout(resolve, 2500)));

    expect(screen.queryByText('general.Deleting')).not.toBeInTheDocument();
    expect(operations).toHaveLength(before);
  });

  it('reads the list again once a row is gone', async () => {
    const { operations } = await renderList('PURGED');
    const listReads = () =>
      operations.filter(({ name }) => name === 'ContainerRegistryListQuery')
        .length;
    const before = listReads();

    await waitFor(() => expect(listReads()).toBeGreaterThan(before), {
      timeout: 4000,
    });
  });

  it('reads the list again when the namespace modal closes after storing one', async () => {
    const { operations } = await renderList(null);
    const listReads = () =>
      operations.filter(({ name }) => name === 'ContainerRegistryListQuery')
        .length;
    const before = listReads();
    act(() => {
      screen.getByRole('button', { name: 'registry.AddNamespace' }).click();
    });
    const { onCancel } = await waitFor(() => {
      expect(mockNamespaceModalProps).toHaveBeenCalled();
      return mockNamespaceModalProps.mock.lastCall?.[0];
    });

    act(() => onCancel());
    expect(listReads()).toBe(before);
    act(() => onCancel({ entityId: 'n2' }));

    await waitFor(() => expect(listReads()).toBeGreaterThan(before));
  });

  it('goes back to the last page from a page past the end', async () => {
    const { operations } = await renderList(null, {
      searchParams: '?current=3',
    });

    await waitFor(() =>
      expect(
        operations.findLast(({ name }) => name === 'ContainerRegistryListQuery')
          ?.variables,
      ).toMatchObject({ offset: 0 }),
    );
  });
});
