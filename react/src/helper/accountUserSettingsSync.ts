/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { jotaiStore } from '../components/DefaultProviders';
import {
  applyMyUserConfig,
  myAppConfigState,
  sendMyUserConfig,
} from '../hooks/useAppConfig';
import { getActAsTarget } from './actAs';
import {
  flushUserSettingsSync,
  readLocalAccountUserSettings,
  removeLocalAccountUserSettings,
  startUserSettingsSync,
  stopUserSettingsSync,
  USER_SETTINGS_CONFIG_KEY,
} from './userSettingsAppConfig';
import { atom } from 'jotai';
import * as _ from 'lodash-es';

type JotaiStore = typeof jotaiStore;

let stopRunning: (() => void) | null = null;

/** Turns true when a write of account settings fails in this page session. */
export const userSettingsSaveFailedState = atom(false);

/**
 * Guide tour flags set in this page session. A failed save rolls the account
 * value back, and a dismissed tour must not reopen because of that (#12039).
 */
export const sessionOpenedToursState = atom<ReadonlySet<string>>(
  new Set<string>(),
);

const TOUR_FLAG_PREFIX = 'has_opened_tour_';

/**
 * Runs at sign-in, after `setMyAppConfigs` (ADR 0035): copies this browser's
 * pre-ADR 0035 localStorage values up once when the account has no
 * `settings` (never in an act-as tab), and sends account setting changes
 * until the returned stop runs.
 */
export const startAccountUserSettingsSync = ({
  store = jotaiStore,
  send = () => sendMyUserConfig(store),
  onError,
}: {
  store?: JotaiStore;
  send?: () => Promise<void>;
  onError: (message: string, error: unknown) => void;
}): (() => void) => {
  stopRunning?.();
  // Another account may sign in to the same page without a reload.
  store.set(userSettingsSaveFailedState, false);
  store.set(sessionOpenedToursState, new Set<string>());
  const reportError = (message: string, error: unknown) => {
    store.set(userSettingsSaveFailedState, true);
    onError(message, error);
  };
  const { status, configs } = store.get(myAppConfigState);
  // A failed sign-in read leaves no document to build on: defaults show and nothing is saved.
  if (status !== 'loaded') return () => {};
  // An act-as tab saves to the target's account but never touches this browser's
  // localStorage, which belongs to the super admin.
  const isActingAs = !!getActAsTarget();

  const hasServerSettings = _.isPlainObject(
    configs.userConfig?.[USER_SETTINGS_CONFIG_KEY],
  );
  if (hasServerSettings && !isActingAs) {
    // The account holds them already; on a shared browser they would reach the next account.
    removeLocalAccountUserSettings(localStorage);
  }
  startUserSettingsSync(send, (error) =>
    reportError('Failed to save user settings', error),
  );
  const local =
    hasServerSettings || isActingAs
      ? {}
      : readLocalAccountUserSettings(localStorage);
  if (!_.isEmpty(local)) {
    applyMyUserConfig(store, [USER_SETTINGS_CONFIG_KEY], local);
    // The local copies stay until the write succeeds, so a failure retries at the next sign-in.
    send()
      .then(() => removeLocalAccountUserSettings(localStorage))
      .catch((error) => {
        const tours = Object.keys(local).filter(
          (name) => name.startsWith(TOUR_FLAG_PREFIX) && local[name] === true,
        );
        store.set(
          sessionOpenedToursState,
          new Set([...store.get(sessionOpenedToursState), ...tours]),
        );
        reportError('Failed to copy user settings to userConfig', error);
      });
  }

  const flushWhenHidden = () => {
    if (document.visibilityState === 'hidden') flushUserSettingsSync();
  };
  document.addEventListener('visibilitychange', flushWhenHidden);
  window.addEventListener('pagehide', flushUserSettingsSync);
  const stop = () => {
    document.removeEventListener('visibilitychange', flushWhenHidden);
    window.removeEventListener('pagehide', flushUserSettingsSync);
    stopUserSettingsSync();
    if (stopRunning === stop) stopRunning = null;
  };
  stopRunning = stop;
  return stop;
};

/** Stops the running sync, if any (joining another server). */
export const stopAccountUserSettingsSync = () => stopRunning?.();
