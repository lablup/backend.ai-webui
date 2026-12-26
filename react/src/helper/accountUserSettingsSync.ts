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
import { readAppConfigDocument } from './appConfigMigrations';
import {
  flushUserSettingsSync,
  sessionOpenedToursState,
  TOUR_FLAG_PREFIX,
  userSettingsSaveFailedState,
  readLocalAccountUserSettings,
  removeLocalAccountUserSettings,
  startUserSettingsSync,
  stopUserSettingsSync,
  USER_SETTINGS_CONFIG_KEY,
} from './userSettingsAppConfig';
import * as _ from 'lodash-es';

type JotaiStore = typeof jotaiStore;

let stopRunning: (() => void) | null = null;

/**
 * Runs at sign-in, after `setMyAppConfigs` (ADR 0035): copies this browser's
 * pre-ADR 0035 localStorage values up once when the account has no
 * `settings` (never in an act-as tab), and sends account setting changes
 * until the returned stop runs.
 */
export const startAccountUserSettingsSync = ({
  store = jotaiStore,
  send = () => sendMyUserConfig(store, undefined, USER_SETTINGS_CONFIG_KEY),
  onError,
}: {
  store?: JotaiStore;
  send?: () => Promise<void>;
  onError: (message: string, error: unknown) => void;
}): (() => void) => {
  stopRunning?.();
  let isCurrent = true;
  // Another account may sign in to the same page without a reload.
  store.set(userSettingsSaveFailedState, false);
  store.set(sessionOpenedToursState, new Set<string>());
  const reportError = (message: string, error: unknown) => {
    // A failure that settles after the next sign-in is logged, not shown to that account.
    if (isCurrent) store.set(userSettingsSaveFailedState, true);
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
  const local = isActingAs ? {} : readLocalAccountUserSettings(localStorage);
  // The local values are version 1; storing them stamps the current version.
  const converted = readAppConfigDocument(
    'userConfig',
    _.isEmpty(local) ? {} : { [USER_SETTINGS_CONFIG_KEY]: local },
  );
  const isConvertible = converted.issues.length === 0;
  if (hasServerSettings && !isActingAs && isConvertible) {
    // The account holds them already; on a shared browser they would reach the next account.
    // Values that cannot be converted were never copied, so they stay.
    removeLocalAccountUserSettings(localStorage);
  }
  startUserSettingsSync(send, (error) =>
    reportError('Failed to save user settings', error),
  );
  const keepLocalToursClosed = () => {
    const tours = Object.keys(local).filter(
      (name) => name.startsWith(TOUR_FLAG_PREFIX) && local[name] === true,
    );
    store.set(
      sessionOpenedToursState,
      new Set([...store.get(sessionOpenedToursState), ...tours]),
    );
  };
  if (!isConvertible) keepLocalToursClosed();
  if (!hasServerSettings && !isConvertible) {
    onError('Failed to convert local user settings', converted.issues[0].error);
  } else if (!hasServerSettings && !_.isEmpty(local)) {
    applyMyUserConfig(
      store,
      [USER_SETTINGS_CONFIG_KEY],
      converted.doc[USER_SETTINGS_CONFIG_KEY],
    );
    // The local copies stay until the write succeeds, so a failure retries at the next sign-in.
    send()
      .then(() => removeLocalAccountUserSettings(localStorage))
      .catch((error) => {
        // A later sign-in owns the session state now.
        if (!isCurrent) return;
        keepLocalToursClosed();
        reportError('Failed to copy user settings to userConfig', error);
      });
  }

  const flushWhenHidden = () => {
    if (document.visibilityState === 'hidden') flushUserSettingsSync();
  };
  document.addEventListener('visibilitychange', flushWhenHidden);
  window.addEventListener('pagehide', flushUserSettingsSync);
  const stop = () => {
    isCurrent = false;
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
