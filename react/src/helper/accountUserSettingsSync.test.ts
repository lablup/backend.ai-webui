/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { jotaiStore } from '../components/DefaultProviders';
import {
  clearMyAppConfigs,
  myAppConfigState,
  setMyAppConfigs,
} from '../hooks/useAppConfig';
import { startAccountUserSettingsSync } from './accountUserSettingsSync';
import { APP_CONFIG_MIGRATIONS } from './appConfigMigrations';
import {
  queueUserSettingWrite,
  sessionOpenedToursState,
  USER_SETTING_STORAGE_PREFIX,
  USER_SETTINGS_WRITE_DELAY_MS,
  userSettingsSaveFailedState,
} from './userSettingsAppConfig';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const actAs = vi.hoisted(() => ({ target: null as unknown }));
vi.mock('./actAs', () => ({ getActAsTarget: () => actAs.target }));

const P = USER_SETTING_STORAGE_PREFIX;

const signIn = (userConfig: Record<string, unknown> | null) =>
  setMyAppConfigs(jotaiStore, [
    { configName: 'userConfig', config: userConfig },
  ]);

const accountSettings = () =>
  jotaiStore.get(myAppConfigState).configs.userConfig?.settings;

const changeSetting = (name: string, value: unknown) =>
  document.dispatchEvent(
    new CustomEvent('backendaiwebui.settings:set', {
      detail: { namespace: 'user', name, value },
    }),
  );

describe('startAccountUserSettingsSync', () => {
  let stop: () => void = () => {};
  const start = (send: () => Promise<void>, onError = vi.fn()) => {
    stop = startAccountUserSettingsSync({ send, onError });
    return onError;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    clearMyAppConfigs(jotaiStore);
    jotaiStore.set(userSettingsSaveFailedState, false);
    actAs.target = null;
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
    delete APP_CONFIG_MIGRATIONS.userConfig;
  });

  it('reads the account settings from the sign-in document and leaves localStorage alone', () => {
    signIn({ settings: { compact_sidebar: true } });
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    expect(accountSettings()).toEqual({ compact_sidebar: true });
    expect(localStorage.length).toBe(0);
    expect(send).not.toHaveBeenCalled();
  });

  it('copies the pre-ADR 0035 local values once, then drops them', async () => {
    localStorage.setItem(P + 'compact_sidebar', 'true');
    localStorage.setItem(P + 'desktop_notification', 'true');
    signIn({ themeFamily: 'default' });
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    expect(accountSettings()).toEqual({ compact_sidebar: true });
    expect(send).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);
    expect(localStorage.getItem(P + 'compact_sidebar')).toBeNull();
    // A device-local setting stays.
    expect(localStorage.getItem(P + 'desktop_notification')).toBe('true');
  });

  it('converts the local values, which are version 1, before it stores them', () => {
    APP_CONFIG_MIGRATIONS.userConfig = {
      settings: [({ compact_sidebar }: any) => ({ sidebar: compact_sidebar })],
    };
    localStorage.setItem(P + 'compact_sidebar', 'true');
    signIn({});
    start(vi.fn().mockResolvedValue(undefined));
    expect(accountSettings()).toEqual({ schemaVersion: 2, sidebar: true });
  });

  it('keeps local values it cannot convert and stores nothing', async () => {
    APP_CONFIG_MIGRATIONS.userConfig = {
      settings: [
        () => {
          throw new Error('unreadable');
        },
      ],
    };
    localStorage.setItem(P + 'compact_sidebar', 'true');
    signIn({});
    const send = vi.fn().mockResolvedValue(undefined);
    const onError = start(send);
    await vi.advanceTimersByTimeAsync(0);
    expect(send).not.toHaveBeenCalled();
    expect(accountSettings()).toBeUndefined();
    expect(localStorage.getItem(P + 'compact_sidebar')).toBe('true');
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('keeps local values it cannot convert after the account got settings of its own', () => {
    APP_CONFIG_MIGRATIONS.userConfig = {
      settings: [
        () => {
          throw new Error('unreadable');
        },
      ],
    };
    localStorage.setItem(P + 'compact_sidebar', 'true');
    signIn({});
    start(vi.fn().mockResolvedValue(undefined));
    stop();
    // The first setting change created `settings`; this is the next sign-in.
    signIn({ settings: { schemaVersion: 2, sidebar: false } });
    start(vi.fn().mockResolvedValue(undefined));
    expect(localStorage.getItem(P + 'compact_sidebar')).toBe('true');
  });

  it.each([
    ['has no settings', {}],
    ['has settings', { settings: { schemaVersion: 2, sidebar: false } }],
  ])(
    'keeps a local tour dismissal for the session when the values cannot be converted and the account %s',
    (_name, userConfig) => {
      APP_CONFIG_MIGRATIONS.userConfig = {
        settings: [
          () => {
            throw new Error('unreadable');
          },
        ],
      };
      localStorage.setItem(P + 'has_opened_tour_back_to_user_view', 'true');
      localStorage.setItem(P + 'compact_sidebar', 'true');
      signIn(userConfig);
      start(vi.fn().mockResolvedValue(undefined));
      expect([...jotaiStore.get(sessionOpenedToursState)]).toEqual([
        'has_opened_tour_back_to_user_view',
      ]);
    },
  );

  it('keeps the local copies when the copy fails, for the next sign-in', async () => {
    localStorage.setItem(P + 'compact_sidebar', 'true');
    signIn({});
    const onError = start(vi.fn().mockRejectedValue(new Error('refused')));
    await vi.advanceTimersByTimeAsync(0);
    expect(localStorage.getItem(P + 'compact_sidebar')).toBe('true');
    expect(onError).toHaveBeenCalledWith(
      'Failed to copy user settings to userConfig',
      expect.any(Error),
    );
  });

  it('keeps a copied tour dismissal for the session when the copy fails', async () => {
    localStorage.setItem(P + 'has_opened_tour_back_to_user_view', 'true');
    signIn({});
    start(vi.fn().mockRejectedValue(new Error('refused')));
    await vi.advanceTimersByTimeAsync(0);
    expect(
      jotaiStore
        .get(sessionOpenedToursState)
        .has('has_opened_tour_back_to_user_view'),
    ).toBe(true);
  });

  it('drops a failed copy that settles after the next sign-in', async () => {
    localStorage.setItem(P + 'has_opened_tour_back_to_user_view', 'true');
    signIn({});
    let reject: (error: Error) => void = () => {};
    start(() => new Promise<void>((_resolve, r) => (reject = r)));
    signIn({ settings: {} });
    start(vi.fn().mockResolvedValue(undefined));
    reject(new Error('refused'));
    await vi.advanceTimersByTimeAsync(0);
    expect(jotaiStore.get(sessionOpenedToursState).size).toBe(0);
    expect(jotaiStore.get(userSettingsSaveFailedState)).toBe(false);
  });

  it("does not show the previous sign-in's failed write to the next one", async () => {
    signIn({ settings: {} });
    let reject: (error: Error) => void = () => {};
    const onError = start(
      () => new Promise<void>((_resolve, r) => (reject = r)),
    );
    changeSetting('compact_sidebar', true);
    await vi.advanceTimersByTimeAsync(USER_SETTINGS_WRITE_DELAY_MS);
    stop();
    signIn({ settings: {} });
    start(vi.fn().mockResolvedValue(undefined));
    reject(new Error('refused'));
    await vi.advanceTimersByTimeAsync(0);
    expect(onError).toHaveBeenCalledWith(
      'Failed to save user settings',
      expect.any(Error),
    );
    expect(jotaiStore.get(userSettingsSaveFailedState)).toBe(false);
  });

  it('starts a new sign-in without the previous session state', () => {
    jotaiStore.set(userSettingsSaveFailedState, true);
    jotaiStore.set(
      sessionOpenedToursState,
      new Set(['has_opened_tour_back_to_user_view']),
    );
    signIn({ settings: {} });
    start(vi.fn().mockResolvedValue(undefined));
    expect(jotaiStore.get(userSettingsSaveFailedState)).toBe(false);
    expect(jotaiStore.get(sessionOpenedToursState).size).toBe(0);
  });

  it("drops this browser's pre-0035 values when the account has settings", () => {
    localStorage.setItem(P + 'compact_sidebar', 'true');
    localStorage.setItem(P + 'desktop_notification', 'true');
    signIn({ settings: { session_monitor_rows: 5 } });
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    expect(accountSettings()).toEqual({ session_monitor_rows: 5 });
    expect(localStorage.getItem(P + 'compact_sidebar')).toBeNull();
    expect(localStorage.getItem(P + 'desktop_notification')).toBe('true');
    expect(send).not.toHaveBeenCalled();
  });

  it('shows a change at once and sends it after the debounce', async () => {
    signIn({ settings: {} });
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    changeSetting('compact_sidebar', true);
    expect(accountSettings()).toEqual({ compact_sidebar: true });
    expect(send).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(USER_SETTINGS_WRITE_DELAY_MS);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('reports a failed write', async () => {
    signIn({ settings: {} });
    const onError = start(vi.fn().mockRejectedValue(new Error('refused')));
    changeSetting('compact_sidebar', true);
    expect(jotaiStore.get(userSettingsSaveFailedState)).toBe(false);
    await vi.advanceTimersByTimeAsync(USER_SETTINGS_WRITE_DELAY_MS);
    expect(onError).toHaveBeenCalledWith(
      'Failed to save user settings',
      expect.any(Error),
    );
    expect(jotaiStore.get(userSettingsSaveFailedState)).toBe(true);
  });

  it("saves to the target's account in an act-as tab without copying this browser's values", async () => {
    actAs.target = { userId: 'u', email: 'x@y', name: 'x' };
    localStorage.setItem(P + 'compact_sidebar', 'true');
    signIn({ settings: { session_monitor_rows: 3 } });
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    // The target's settings show; the super admin's local values stay where they are.
    expect(accountSettings()).toEqual({ session_monitor_rows: 3 });
    expect(localStorage.getItem(P + 'compact_sidebar')).toBe('true');
    queueUserSettingWrite('session_monitor_rows', 9);
    await vi.advanceTimersByTimeAsync(USER_SETTINGS_WRITE_DELAY_MS);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('copies nothing up in an act-as tab when the target has no settings', async () => {
    actAs.target = { userId: 'u', email: 'x@y', name: 'x' };
    localStorage.setItem(P + 'compact_sidebar', 'true');
    signIn({});
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    await vi.advanceTimersByTimeAsync(USER_SETTINGS_WRITE_DELAY_MS);
    expect(accountSettings()).toBeUndefined();
    expect(send).not.toHaveBeenCalled();
    expect(localStorage.getItem(P + 'compact_sidebar')).toBe('true');
  });

  it('starts nothing after a failed sign-in read', async () => {
    setMyAppConfigs(jotaiStore, null);
    const send = vi.fn().mockResolvedValue(undefined);
    start(send);
    changeSetting('compact_sidebar', true);
    await vi.advanceTimersByTimeAsync(USER_SETTINGS_WRITE_DELAY_MS);
    expect(jotaiStore.get(myAppConfigState).status).toBe('failed');
    expect(send).not.toHaveBeenCalled();
  });
});
