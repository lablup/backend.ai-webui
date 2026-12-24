/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import SchedulerSettingModal from './SchedulerSettingModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { message, setting } = vi.hoisted(() => ({
  message: { success: vi.fn(), error: vi.fn() },
  setting: { get: vi.fn(), set: vi.fn(), delete: vi.fn() },
}));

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
  useSuspendedBackendaiClient: () => ({ setting }),
}));

const setup = async () => {
  const user = userEvent.setup();
  const onRequestClose = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SchedulerSettingModal open onRequestClose={onRequestClose} />
    </QueryClientProvider>,
  );
  await user.click(
    screen.getByRole('combobox', { name: 'settings.Scheduler' }),
  );
  await user.click(await screen.findByRole('option', { name: 'FIFO' }));
  await waitFor(() => expect(screen.getByRole('checkbox')).toBeChecked());
  return {
    user,
    onRequestClose,
    save: screen.getByRole('button', { name: 'button.Save' }),
    cancel: screen.getByRole('button', { name: 'button.Cancel' }),
  };
};

describe('SchedulerSettingModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setting.get.mockResolvedValue({ result: null });
  });

  it('keeps Save pending until the request settles, then closes', async () => {
    let settle = (_: { result: string }) => {};
    setting.delete.mockReturnValue(
      new Promise((resolve) => {
        settle = resolve;
      }),
    );
    const { user, onRequestClose, save, cancel } = await setup();

    await user.dblClick(save);
    await waitFor(() => expect(setting.delete).toHaveBeenCalledTimes(1));
    expect(save).toHaveAttribute('aria-busy', 'true');
    expect(cancel).toHaveAttribute('aria-disabled', 'true');
    expect(onRequestClose).not.toHaveBeenCalled();

    await act(async () => settle({ result: 'ok' }));
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));
    expect(message.success).toHaveBeenCalledWith(
      'notification.SuccessfullyUpdated',
    );
    await waitFor(() => expect(save).not.toHaveAttribute('aria-busy', 'true'));
  });

  it('reports a failed request and stays open', async () => {
    setting.delete.mockRejectedValue(new Error('etcd is down'));
    const { user, onRequestClose, save } = await setup();

    await user.click(save);
    await waitFor(() =>
      expect(message.error).toHaveBeenCalledWith('etcd is down'),
    );
    await waitFor(() => expect(save).not.toHaveAttribute('aria-busy', 'true'));
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});
