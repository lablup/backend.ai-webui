/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { StoragePolicyV2SettingModalTestQuery } from '../../../__generated__/StoragePolicyV2SettingModalTestQuery.graphql';
import StoragePolicyV2SettingModal from './StoragePolicyV2SettingModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import type { OperationDescriptor } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message }) },
}));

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

const EXISTING_POLICY = {
  entityId: 'b3a7e6a4-1fd4-4c5d-9a6f-0a3f4b8e2c23',
  name: 'existing-policy',
  maxVfolderCount: 3,
  maxQuotaScopeSize: null,
  permissions: ['CREATE', 'DELETE'],
};

const RELAY_ERROR = Object.assign(
  new Error('No data returned for operation `%s`, got error(s): %s'),
  { source: { errors: [{ message: 'server reason' }] } },
);

const FAILURES: Array<[string, Error, string]> = [
  ['the reason the server gave', RELAY_ERROR, 'server reason'],
  ['the network error', new Error('Failed to fetch'), 'Failed to fetch'],
];

const EditHost = () => {
  const data = useLazyLoadQuery<StoragePolicyV2SettingModalTestQuery>(
    graphql`
      query StoragePolicyV2SettingModalTestQuery @relay_test_operation {
        adminStoragePolicies {
          items {
            ...StoragePolicyV2SettingModalFragment
          }
        }
      }
    `,
    {},
  );
  return (
    <StoragePolicyV2SettingModal
      open
      storagePolicyFrgmt={data.adminStoragePolicies.items[0]}
      onOk={vi.fn()}
      onCancel={vi.fn()}
    />
  );
};

const renderModal = (mode: 'create' | 'edit', failure?: Error) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const resolve = (operation: OperationDescriptor) => {
    environment.mock.queueOperationResolver((next) => resolve(next));
    if (failure && operation.request.node.params.operationKind === 'mutation') {
      return failure;
    }
    return MockPayloadGenerator.generate(operation, {
      StoragePolicy: () => EXISTING_POLICY,
    });
  };
  environment.mock.queueOperationResolver(resolve);
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        {mode === 'edit' ? (
          <EditHost />
        ) : (
          <StoragePolicyV2SettingModal
            open
            storagePolicyFrgmt={null}
            onOk={vi.fn()}
            onCancel={vi.fn()}
          />
        )}
      </Suspense>
    </RelayEnvironmentProvider>,
  );
};

describe('StoragePolicyV2SettingModal success messages', () => {
  beforeEach(() => {
    message.success.mockClear();
  });

  it('says a storage policy was created', async () => {
    const user = userEvent.setup();
    renderModal('create');

    await user.type(
      await screen.findByRole('textbox', { name: 'resourcePolicy.Name' }),
      'new-policy',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));

    await waitFor(() =>
      expect(message.success).toHaveBeenCalledWith(
        'resourcePolicy.StoragePolicyCreated',
      ),
    );
  });

  it('says a storage policy was updated', async () => {
    const user = userEvent.setup();
    renderModal('edit');

    const count = await screen.findByRole('spinbutton', {
      name: 'resourcePolicy.MaxFolderCount',
    });
    await user.clear(count);
    await user.type(count, '5');
    await user.tab();
    await user.click(screen.getByRole('button', { name: /button.Save/ }));

    await waitFor(() =>
      expect(message.success).toHaveBeenCalledWith(
        'resourcePolicy.StoragePolicyUpdated',
      ),
    );
  });
});

describe('StoragePolicyV2SettingModal failure messages', () => {
  it.each(FAILURES)('shows %s', async (_label, failure, shown) => {
    const user = userEvent.setup();
    renderModal('create', failure);

    await user.type(
      await screen.findByRole('textbox', { name: 'resourcePolicy.Name' }),
      'new-policy',
    );
    await user.click(screen.getByRole('button', { name: /button.Create/ }));

    await waitFor(() => expect(message.error).toHaveBeenCalledWith(shown));
  });
});
