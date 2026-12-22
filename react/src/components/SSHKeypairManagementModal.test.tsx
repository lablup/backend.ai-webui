/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import SSHKeypairManagementModal from './SSHKeypairManagementModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, useLayoutEffect } from 'react';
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

// Counts commits, not renders: React may render a fallback it never shows.
const outerFallbackShown = vi.fn();
const OuterFallback = () => {
  useLayoutEffect(() => {
    outerFallbackShown();
  }, []);
  return null;
};

const renderPendingModal = () => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={<OuterFallback />}>
        <SSHKeypairManagementModal open onRequestClose={onRequestClose} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return environment;
};

const resolveOperation = async (
  environment: ReturnType<typeof createMockEnvironment>,
  name: string,
  publicKeys: Array<string> = [],
) => {
  const findOperation = () =>
    environment.mock
      .getAllOperations()
      .find((op) => op.request.node.operation.name === name);
  await waitFor(() => expect(findOperation()).toBeDefined());
  await act(async () => {
    const operation = findOperation()!;
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        SSHKeyPage: () => ({
          items: publicKeys.map((publicKey) => ({
            id: publicKey,
            fieldId: KEY_ID,
            publicKey,
            isDefault: false,
          })),
        }),
      }),
    );
  });
};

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

  it('loads the list inside the dialog only', async () => {
    const environment = renderPendingModal();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    await resolveOperation(environment, 'SSHKeyListQuery', [
      'ssh-rsa EXISTING',
    ]);

    expect(await screen.findByText('ssh-rsa EXISTING')).toBeInTheDocument();
    expect(outerFallbackShown).not.toHaveBeenCalled();
  });

  it('refreshes the list in the open dialog after adding a key', async () => {
    const user = userEvent.setup();
    const environment = renderPendingModal();
    await resolveOperation(environment, 'SSHKeyListQuery', [
      'ssh-rsa EXISTING',
    ]);

    await user.type(
      screen.getByRole('textbox', { name: 'userSettings.PublicKey' }),
      'ssh-ed25519 NEW',
    );
    await user.click(screen.getByRole('button', { name: 'button.Add' }));
    await resolveOperation(environment, 'SSHKeyListCreateMutation');

    // The refetch is in flight: the old rows and the form stay on screen.
    expect(screen.getByText('ssh-rsa EXISTING')).toBeVisible();
    expect(
      screen.getByRole('textbox', { name: 'userSettings.PublicKey' }),
    ).toBeVisible();

    await resolveOperation(environment, 'SSHKeyListQuery', [
      'ssh-rsa EXISTING',
      'ssh-ed25519 NEW',
    ]);

    expect(await screen.findByText('ssh-ed25519 NEW')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(outerFallbackShown).not.toHaveBeenCalled();
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('refreshes the list in the open dialog after deleting a key', async () => {
    const user = userEvent.setup();
    const environment = renderPendingModal();
    await resolveOperation(environment, 'SSHKeyListQuery', [
      'ssh-rsa EXISTING',
    ]);

    await user.click(screen.getByRole('button', { name: 'button.Delete' }));
    await user.click(await screen.findByRole('button', { name: 'Confirm' }));
    await resolveOperation(environment, 'SSHKeyListPurgeMutation');

    expect(screen.getByText('ssh-rsa EXISTING')).toBeVisible();

    await resolveOperation(environment, 'SSHKeyListQuery', []);

    await waitFor(() =>
      expect(screen.queryByText('ssh-rsa EXISTING')).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(outerFallbackShown).not.toHaveBeenCalled();
    expect(onRequestClose).not.toHaveBeenCalled();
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
              'SSHKeyListCreateMutation',
          ),
      ).toBe(true),
    );
    const operation = environment.mock
      .getAllOperations()
      .find(
        (op) => op.request.node.operation.name === 'SSHKeyListCreateMutation',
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
              op.request.node.operation.name === 'SSHKeyListSetDefaultMutation',
          )?.request.variables,
      ).toEqual({ id: KEY_ID, input: { isDefault: true } }),
    );
  });
});
