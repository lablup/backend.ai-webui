/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import ConfigurationsSettingList from './ConfigurationsSettingList';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: { useApp: () => ({ message }) },
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const setSetting = vi.fn();
vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({
    get_resource_slots: async () => ({}),
    setting: { get: async () => ({ result: '7' }), set: setSetting },
  }),
}));

// The setting list needs a wide layout to show its rows.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => ({
    xs: true,
    sm: true,
    md: true,
    lg: true,
    xl: true,
  }),
}));

vi.mock('./OverlayNetworkSettingModal', () => ({ default: () => null }));
vi.mock('./OpenIDConnectSettingModal', () => ({ default: () => null }));

type SaveRequest = {
  resolve: (value: { result: string }) => void;
  reject: (reason: Error) => void;
};

// Opened from the page, whose state decides whether the dialog is open.
const openAndSave = async () => {
  const user = userEvent.setup();
  const request = {} as SaveRequest;
  setSetting.mockReturnValue(
    new Promise((resolve, reject) =>
      Object.assign(request, { resolve, reject }),
    ),
  );
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <Suspense fallback={null}>
          <ConfigurationsSettingList />
        </Suspense>
      </QueryClientProvider>
    </MemoryRouter>,
  );
  const [, schedulerButton] = await screen.findAllByRole('button', {
    name: 'settings.Config',
  });
  await user.click(schedulerButton);
  const dialog = within(await screen.findByRole('dialog'));
  await user.click(
    dialog.getByRole('combobox', { name: 'settings.Scheduler' }),
  );
  await user.click(await screen.findByRole('option', { name: 'FIFO' }));
  const retries = dialog.getByRole('spinbutton');
  await waitFor(() => expect(retries).toHaveDisplayValue('7'));
  await user.clear(retries);
  await user.type(retries, '12');
  await user.click(dialog.getByRole('button', { name: 'button.Save' }));
  await waitFor(() => expect(setSetting).toHaveBeenCalled());
  return { user, request };
};

const failures = {
  'is refused': {
    settle: (request: SaveRequest) => request.resolve({ result: 'error' }),
    toast: 'settings.FailedToSaveSettings',
  },
  'is rejected': {
    settle: (request: SaveRequest) => request.reject(new Error('etcd is down')),
    toast: 'etcd is down',
  },
};

describe('SchedulerSettingModal on the Configurations tab (#11799)', () => {
  beforeEach(() => {
    setSetting.mockReset();
    message.success.mockReset();
    message.error.mockReset();
  });

  it('closes after a successful save', async () => {
    const { request } = await openAndSave();
    await act(async () => request.resolve({ result: 'ok' }));

    expect(message.success).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(Object.entries(failures))(
    'keeps the input and shows the error when the save %s',
    async (_name, { settle, toast }) => {
      const { request } = await openAndSave();
      await act(async () => settle(request));

      expect(message.error).toHaveBeenCalledExactlyOnceWith(toast);
      expect(screen.getByRole('spinbutton')).toHaveDisplayValue('12');
    },
  );

  it.each(['ok', 'error'])(
    'stays closed when cancelled before the save ends with "%s"',
    async (result) => {
      const { user, request } = await openAndSave();
      await user.click(screen.getByRole('button', { name: 'button.Cancel' }));
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
      );

      await act(async () => request.resolve({ result }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    },
  );
});
