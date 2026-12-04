/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import { BAIAppProvider } from '../../../app-shim';
import type { SFTPProxyMapState } from '../../../hooks/useSFTPResourceGroups';
import UpdateResourceGroupsModal from './UpdateResourceGroupsModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const applyGroupProxyDelta = vi.hoisted(() => vi.fn());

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

vi.mock('../../../hooks/useSFTPResourceGroups', async (importOriginal) => {
  const originalModule =
    await importOriginal<
      typeof import('../../../hooks/useSFTPResourceGroups')
    >();
  return {
    ...originalModule,
    useSFTPResourceGroups: () => ({ applyGroupProxyDelta }),
  };
});

const sftpMapState = (
  overrides: Partial<SFTPProxyMapState> = {},
): SFTPProxyMapState =>
  ({
    data: undefined,
    error: null,
    isError: false,
    isFetching: false,
    refetch: vi.fn(() => Promise.resolve()),
    ...overrides,
  }) as SFTPProxyMapState;

const renderModal = (sftpProxyMap: SFTPProxyMapState) => {
  const environment = createMockEnvironment();
  const resolve = (operation: OperationDescriptor) => {
    environment.mock.queueOperationResolver((next) => resolve(next));
    return MockPayloadGenerator.generate(operation, {
      StorageVolumeList: () => ({
        items: [{ proxy: 'local' }, { proxy: 'nfs-1' }],
      }),
    });
  };
  environment.mock.queueOperationResolver(resolve);
  const onRequestClose = vi.fn();
  const tree = (map: SFTPProxyMapState) => (
    <RelayEnvironmentProvider environment={environment}>
      <BAIAppProvider>
        <Suspense fallback={null}>
          <UpdateResourceGroupsModal
            open
            resourceGroupNames={['rg-a']}
            sftpProxyMap={map}
            onRequestClose={onRequestClose}
          />
        </Suspense>
      </BAIAppProvider>
    </RelayEnvironmentProvider>
  );
  const { rerender } = render(tree(sftpProxyMap));
  return {
    onRequestClose,
    rerenderWithMap: (map: SFTPProxyMapState) => rerender(tree(map)),
  };
};

beforeEach(() => {
  applyGroupProxyDelta.mockReset();
  applyGroupProxyDelta.mockResolvedValue([]);
});

describe('UpdateResourceGroupsModal', () => {
  it('shows a failed map read with a refresh and keeps OK disabled', async () => {
    const user = userEvent.setup();
    const refetch = vi.fn(() => Promise.resolve());
    renderModal(
      sftpMapState({
        isError: true,
        error: new Error('etcd down'),
        refetch: refetch as unknown as SFTPProxyMapState['refetch'],
      }),
    );

    expect(
      await screen.findByText('storageProxy.SFTPStorageProxiesLoadFailedHelp'),
    ).toBeInTheDocument();
    // Astryx keeps a disabled button focusable and marks it with aria-disabled.
    expect(screen.getByRole('button', { name: /OK|ok/i })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.click(screen.getByRole('button', { name: /button.Refresh/ }));
    expect(refetch).toHaveBeenCalled();
  });

  it('applies nothing when the map changes under an untouched form', async () => {
    const user = userEvent.setup();
    const { onRequestClose, rerenderWithMap } = renderModal(
      sftpMapState({ data: { local: ['rg-a'] } }),
    );
    expect(
      await screen.findByRole('option', { name: 'local', hidden: true }),
    ).toHaveAttribute('aria-selected', 'true');

    // Another admin adds rg-a to nfs-1 and the list's map refetches.
    rerenderWithMap(
      sftpMapState({ data: { local: ['rg-a'], 'nfs-1': ['rg-a'] } }),
    );
    await user.click(screen.getByRole('button', { name: /OK|ok/i }));

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(applyGroupProxyDelta).not.toHaveBeenCalled();
  });
});
