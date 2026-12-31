/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import OpenIDConnectSettingModal from './OpenIDConnectSettingModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { message, readPluginConfig, applyPluginConfigChange } = vi.hoisted(
  () => ({
    message: { success: vi.fn(), error: vi.fn() },
    readPluginConfig: vi.fn(),
    applyPluginConfigChange: vi.fn(),
  }),
);

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));

vi.mock('../helper/pluginEtcdConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/pluginEtcdConfig')>()),
  readPluginConfig,
  applyPluginConfigChange,
  isPluginConfigChangeEmpty: () => false,
}));

vi.mock('../helper/openidPluginConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/openidPluginConfig')>()),
  readOpenIDStoredConfig: () => ({
    values: {
      well_known: 'https://idp.example.com/.well-known',
      client_id: 'webui',
      client_auth: 'client_secret',
      login_uri: 'https://webui.example.com/login',
      group_mapping: [],
    },
    secrets: { client_secret: true, private_key: false, secret: 'set' },
    storedCredentials: { client_secret: true, private_key: false },
  }),
}));

// They run Relay queries the save does not depend on.
vi.mock('../../AdminUsersPage/components/UserResourcePolicySelect', () => ({
  default: () => null,
}));

const setup = async () => {
  const user = userEvent.setup();
  const onRequestClose = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OpenIDConnectSettingModal open onRequestClose={onRequestClose} />
    </QueryClientProvider>,
  );
  await screen.findByRole('textbox', { name: 'settings.sso.ClientID' });
  return {
    user,
    onRequestClose,
    save: screen.getByRole('button', { name: 'button.Save' }),
    cancel: screen.getByRole('button', { name: 'button.Cancel' }),
  };
};

describe('OpenIDConnectSettingModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    readPluginConfig.mockResolvedValue({});
  });

  it('keeps Save pending until the request settles, then closes', async () => {
    let settle = () => {};
    applyPluginConfigChange.mockReturnValue(
      new Promise<void>((resolve) => {
        settle = resolve;
      }),
    );
    const { user, onRequestClose, save, cancel } = await setup();

    await user.dblClick(save);
    await waitFor(() =>
      expect(applyPluginConfigChange).toHaveBeenCalledTimes(1),
    );
    expect(save).toHaveAttribute('aria-busy', 'true');
    expect(cancel).toHaveAttribute('aria-disabled', 'true');
    expect(onRequestClose).not.toHaveBeenCalled();

    await act(async () => settle());
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));
    expect(message.success).toHaveBeenCalledWith(
      'notification.SuccessfullyUpdated',
    );
    await waitFor(() => expect(save).not.toHaveAttribute('aria-busy', 'true'));
  });

  it('reports a failed request and stays open', async () => {
    applyPluginConfigChange.mockRejectedValue(new Error('etcd is down'));
    const { user, onRequestClose, save } = await setup();

    await user.click(save);
    await waitFor(() =>
      expect(message.error).toHaveBeenCalledWith('etcd is down'),
    );
    await waitFor(() => expect(save).not.toHaveAttribute('aria-busy', 'true'));
    expect(onRequestClose).not.toHaveBeenCalled();
    // The first save's read plus the refetch: two keys each.
    expect(readPluginConfig).toHaveBeenCalledTimes(4);
  });
});
