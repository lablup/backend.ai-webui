/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getDefaultLoginConfig } from '../../../helper/loginConfig';
import type { AppConfigUpdate } from '../../../hooks/useAppConfig';
import {
  baseLoginConfigState,
  loginConfigState,
} from '../../../hooks/useWebUIConfig';
import WebUISettingList from './WebUISettingList';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const modalError = vi.fn();
vi.mock('../../../app-shim', () => ({
  App: {
    useApp: () => ({
      modal: { error: modalError, confirm: vi.fn() },
      message: { success: vi.fn(), error: vi.fn() },
    }),
  },
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

// A wide viewport, so the list renders every group instead of the narrow nav.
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

vi.mock('../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks')>()),
  useCurrentDomainValue: () => 'default',
}));

type Write = (update: AppConfigUpdate) => Promise<void>;
const domainWrite = vi.fn<Write>();
const publicWrite = vi.fn<Write>();
const globalWrite = vi.fn<Write>();

vi.mock('../../../components/AnnouncementEditModal', () => ({
  default: () => null,
}));
vi.mock('./SettingsJsonModal', () => ({ default: () => null }));
vi.mock('./MenuKeySelector', () => ({ default: () => null }));
vi.mock('./PluginPathInput', () => ({ default: () => null }));

const deferred = () => {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

// The document a write would store, given an empty stored document.
const writtenDoc = (write: typeof domainWrite, call: number) =>
  (write.mock.calls[call][0] as (current: unknown) => unknown)(undefined);

const renderList = (
  store = createStore(),
  savedGlobalSettings: Record<string, unknown> = {},
) => {
  if (!store.get(loginConfigState)) {
    store.set(baseLoginConfigState, getDefaultLoginConfig());
  }
  const view = render(
    <MemoryRouter>
      <JotaiProvider store={store}>
        <WebUISettingList
          savedDomainSettings={{}}
          savedPublicSettings={{}}
          savedGlobalSettings={savedGlobalSettings}
          setDomainSettings={domainWrite}
          setPublicSettings={publicWrite}
          setGlobalSettings={globalWrite}
        />
      </JotaiProvider>
    </MemoryRouter>,
  );
  return Object.assign(store, { unmount: view.unmount });
};

const checkboxOf = (key: string) =>
  within(screen.getByTestId(`webui-setting-${key}`)).getByRole('checkbox');

describe('WebUISettingList', () => {
  // jsdom has no ResizeObserver; the setting list's layout measures with it.
  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;

  beforeEach(() => {
    domainWrite.mockReset();
    publicWrite.mockReset();
    globalWrite.mockReset();
    modalError.mockReset();
  });
  afterEach(() => vi.clearAllMocks());

  it('shows a change in the row and the atom before the write resolves', async () => {
    const write = deferred();
    domainWrite.mockReturnValue(write.promise);
    const store = renderList();

    expect(checkboxOf('hideAgents')).toBeChecked();
    fireEvent.click(checkboxOf('hideAgents'));

    expect(checkboxOf('hideAgents')).not.toBeChecked();
    expect(store.get(loginConfigState)?.hideAgents).toBe(false);
    expect(domainWrite).toHaveBeenCalledTimes(1);
    expect(writtenDoc(domainWrite, 0)).toEqual({ hideAgents: false });
    expect(publicWrite).not.toHaveBeenCalled();

    await act(async () => write.resolve());
    expect(store.get(loginConfigState)?.hideAgents).toBe(false);
    expect(modalError).not.toHaveBeenCalled();
  });

  it('saves the decimal places to the shared document, keeping its other keys', async () => {
    globalWrite.mockResolvedValue();
    renderList();
    const input = within(
      screen.getByTestId('webui-setting-maxDecimalPlaces'),
    ).getByRole('spinbutton');
    expect(input).toHaveAttribute('placeholder', '2');

    fireEvent.change(input, { target: { value: '3' } });
    await act(async () => {
      fireEvent.blur(input);
    });

    expect(globalWrite).toHaveBeenCalledTimes(1);
    const update = globalWrite.mock.calls[0][0] as (
      current: unknown,
    ) => unknown;
    expect(update({ other: 'kept' })).toEqual({
      other: 'kept',
      maxDecimalPlaces: 3,
    });
    expect(domainWrite).not.toHaveBeenCalled();
    expect(publicWrite).not.toHaveBeenCalled();
  });

  it('leaves the shared document alone on reset all', async () => {
    domainWrite.mockResolvedValue();
    publicWrite.mockResolvedValue();
    const store = renderList(createStore(), { maxDecimalPlaces: 3 });

    // The list's header button comes before the dialog it opens.
    fireEvent.click(screen.getAllByText('button.Reset')[0]);
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.change(dialog.getByRole('textbox'), {
      target: { value: 'button.Reset' },
    });
    await act(async () => {
      fireEvent.click(
        dialog.getAllByRole('button', { name: /button\.Reset/ }).at(-1)!,
      );
    });

    expect(domainWrite).toHaveBeenCalledTimes(1);
    expect(globalWrite).not.toHaveBeenCalled();
    expect(store.get(loginConfigState)?.maxDecimalPlaces).toBe(3);
  });

  it('rounds a fraction typed into a whole-number row to the nearest whole number', async () => {
    domainWrite.mockResolvedValue();
    renderList();
    const input = within(
      screen.getByTestId('webui-setting-maxCountForPreopenPorts'),
    ).getByRole('spinbutton');

    fireEvent.change(input, { target: { value: '2.5' } });
    fireEvent.blur(input);

    expect(domainWrite).toHaveBeenCalledTimes(1);
    const saved = (
      writtenDoc(domainWrite, 0) as { maxCountForPreopenPorts: number }
    ).maxCountForPreopenPorts;
    expect(saved).toBe(3);
  });

  it('shows a size row at its toggle default with the size disabled', () => {
    renderList();
    for (const [key, toggle] of [
      ['maxFileUploadSize', 'webuiSettings.ServerLimit'],
      ['fileUploadChunkSize', 'webuiSettings.Automatic'],
      ['maxShmPerContainer', 'webuiSettings.Unlimited'],
    ]) {
      const row = within(screen.getByTestId(`webui-setting-${key}`));
      expect(row.getByRole('checkbox', { name: toggle })).toBeChecked();
      expect(row.getByRole('spinbutton')).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    }
  });

  it('shows an unset size row empty, with its default as the placeholder', () => {
    renderList();
    const row = within(
      screen.getByTestId('webui-setting-maxMemoryPerContainer'),
    );
    const input = row.getByRole('spinbutton');
    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('placeholder', '64');
  });

  it('stores nothing on unticking Automatic until a size is entered', async () => {
    domainWrite.mockResolvedValue();
    renderList();
    const row = within(screen.getByTestId('webui-setting-fileUploadChunkSize'));

    fireEvent.click(
      row.getByRole('checkbox', { name: 'webuiSettings.Automatic' }),
    );
    expect(domainWrite).not.toHaveBeenCalled();
    const input = row.getByRole('spinbutton');
    expect(input).not.toHaveAttribute('aria-disabled');

    fireEvent.change(input, { target: { value: '64' } });
    fireEvent.blur(input);

    expect(domainWrite).toHaveBeenCalledTimes(1);
    expect(writtenDoc(domainWrite, 0)).toEqual({ fileUploadChunkSize: 64 });
    expect(
      row.getByRole('checkbox', { name: 'webuiSettings.Automatic' }),
    ).not.toBeChecked();
  });

  it('stores the file size limit in bytes', async () => {
    domainWrite.mockResolvedValue();
    renderList();
    const row = within(screen.getByTestId('webui-setting-maxFileUploadSize'));

    fireEvent.click(
      row.getByRole('checkbox', { name: 'webuiSettings.ServerLimit' }),
    );
    const input = row.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '2' } });
    fireEvent.blur(input);

    expect(writtenDoc(domainWrite, 0)).toEqual({
      maxFileUploadSize: 2 * 1024 ** 3,
    });
  });

  it('rolls the row and the atom back when the write fails', async () => {
    domainWrite.mockRejectedValue(new Error('denied'));
    const store = renderList();

    await act(async () => {
      fireEvent.click(checkboxOf('hideAgents'));
    });

    expect(checkboxOf('hideAgents')).toBeChecked();
    expect(store.get(loginConfigState)?.hideAgents).toBe(true);
    expect(modalError).toHaveBeenCalledTimes(1);
  });

  it('writes one scope at a time, the latest values last', async () => {
    const first = deferred();
    domainWrite.mockReturnValueOnce(first.promise).mockResolvedValue();
    const store = renderList();

    fireEvent.click(checkboxOf('hideAgents'));
    fireEvent.click(checkboxOf('enableReservoir'));
    expect(domainWrite).toHaveBeenCalledTimes(1);
    expect(store.get(loginConfigState)?.enableReservoir).toBe(true);

    await act(async () => first.resolve());
    expect(domainWrite).toHaveBeenCalledTimes(2);
    expect(writtenDoc(domainWrite, 1)).toEqual({
      hideAgents: false,
      enableReservoir: true,
    });
  });

  it('writes a public setting to the public document only', async () => {
    publicWrite.mockResolvedValue();
    const store = renderList();

    await act(async () => {
      fireEvent.click(checkboxOf('allowAnonymousChangePassword'));
    });

    expect(store.get(loginConfigState)?.allowAnonymousChangePassword).toBe(
      true,
    );
    expect(publicWrite).toHaveBeenCalledTimes(1);
    expect(writtenDoc(publicWrite, 0)).toEqual({
      allowAnonymousChangePassword: true,
    });
    expect(domainWrite).not.toHaveBeenCalled();
  });

  it('keeps the leave guard until the write lands, even after the list unmounts', async () => {
    const write = deferred();
    domainWrite.mockReturnValue(write.promise);
    const store = renderList();

    fireEvent.click(checkboxOf('hideAgents'));
    store.unmount();
    const during = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(during);
    expect(during.defaultPrevented).toBe(true);

    await act(async () => write.resolve());
    const after = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  it('a remount during a write starts from the values being written', async () => {
    const write = deferred();
    domainWrite.mockReturnValueOnce(write.promise).mockResolvedValue();
    const store = renderList();

    fireEvent.click(checkboxOf('hideAgents'));
    store.unmount();
    // The cached document is still the old one while the write is in flight.
    renderList(store);
    expect(checkboxOf('hideAgents')).not.toBeChecked();

    fireEvent.click(checkboxOf('enableReservoir'));
    await act(async () => write.resolve());
    expect(writtenDoc(domainWrite, domainWrite.mock.calls.length - 1)).toEqual({
      hideAgents: false,
      enableReservoir: true,
    });
  });
});
