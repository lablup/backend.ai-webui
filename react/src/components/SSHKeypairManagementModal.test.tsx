/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import SSHKeypairManagementModal from './SSHKeypairManagementModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const messageError = vi.fn();
const messageSuccess = vi.fn();

vi.mock('../app-shim', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: { error: messageError, success: messageSuccess },
        modal: {},
      }),
    },
  };
});

const onRequestClose = vi.fn();

const KEY_ID = '11111111-1111-1111-1111-111111111111';

const renderModal = () => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      SSHKeyPage: () => ({
        items: [
          {
            fieldId: KEY_ID,
            publicKey: 'ssh-rsa EXISTING',
            isDefault: false,
          },
        ],
      }),
    }),
  );
  const view = render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <SSHKeypairManagementModal open onRequestClose={onRequestClose} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return { environment, ...view };
};

describe('SSHKeypairManagementModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists the registered public keys', async () => {
    renderModal();
    expect(await screen.findByText('ssh-rsa EXISTING')).toBeInTheDocument();
  });

  it('adds a public key with createMySshKey', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal();
    await screen.findByText('ssh-rsa EXISTING');

    await user.type(
      screen.getByRole('textbox', { name: 'userSettings.PublicKey' }),
      'ssh-ed25519 NEW',
    );
    await user.click(screen.getByRole('button', { name: 'button.Add' }));

    await waitFor(() =>
      expect(
        environment.mock
          .getAllOperations()
          .some(
            (operation) =>
              operation.request.node.operation.name ===
              'SSHKeypairManagementModalCreateMutation',
          ),
      ).toBe(true),
    );
    const operation = environment.mock
      .getAllOperations()
      .find(
        (op) =>
          op.request.node.operation.name ===
          'SSHKeypairManagementModalCreateMutation',
      )!;
    expect(operation.request.variables).toEqual({
      input: { publicKey: 'ssh-ed25519 NEW' },
    });
  });

  it('sets a key as default with updateSshKey', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal();
    await screen.findByText('ssh-rsa EXISTING');

    await user.click(
      screen.getByRole('button', { name: 'userSettings.SetDefaultSSHKey' }),
    );

    await waitFor(() =>
      expect(
        environment.mock
          .getAllOperations()
          .find(
            (op) =>
              op.request.node.operation.name ===
              'SSHKeypairManagementModalSetDefaultMutation',
          )?.request.variables,
      ).toEqual({ id: KEY_ID, input: { isDefault: true } }),
    );
  });
});
