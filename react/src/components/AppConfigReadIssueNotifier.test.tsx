/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { APP_CONFIG_MIGRATIONS } from '../helper/appConfigMigrations';
import { setMyAppConfigs } from '../hooks/useAppConfig';
import AppConfigReadIssueNotifier from './AppConfigReadIssueNotifier';
import { act, render } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const client = vi.hoisted(() => ({ is_superadmin: false }));
const notification = vi.hoisted(() => ({
  upsertNotification: vi.fn(),
  clearNotification: vi.fn(),
}));

vi.mock('../hooks', () => ({
  useSuspendedBackendaiClient: () => client,
  useCurrentDomainValue: () => 'default',
  useCurrentDomain: () => ({ id: 'domain-1', name: 'default' }),
}));
vi.mock('../hooks/useBAINotification', () => ({
  useSetBAINotification: () => notification,
}));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: { names: string }) =>
      options ? `${key}: ${options.names}` : key,
  }),
}));

const rows = (configs: Record<string, unknown>) =>
  Object.entries(configs).map(([configName, config]) => ({
    configName,
    config,
  }));

const shown = () =>
  notification.upsertNotification.mock.calls.map(
    ([{ description }]) => description,
  );

describe('AppConfigReadIssueNotifier', () => {
  beforeEach(() => {
    client.is_superadmin = false;
    vi.clearAllMocks();
    const fail = () => {
      throw new Error('cannot convert');
    };
    APP_CONFIG_MIGRATIONS.userConfig = { dashboard: [fail] };
    APP_CONFIG_MIGRATIONS.domainConfig = { settings: [fail] };
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    delete APP_CONFIG_MIGRATIONS.userConfig;
    delete APP_CONFIG_MIGRATIONS.domainConfig;
    vi.restoreAllMocks();
  });

  const renderWith = (configs: Record<string, unknown>) => {
    const store = createStore();
    setMyAppConfigs(store, rows(configs));
    render(
      <Provider store={store}>
        <AppConfigReadIssueNotifier />
      </Provider>,
    );
    return store;
  };

  it('shows nothing when every document is readable', () => {
    renderWith({ userConfig: { themeFamily: 'blue' } });
    expect(shown()).toEqual([]);
  });

  it('tells the user once about a sub-key that could not be converted', () => {
    const configs = {
      userConfig: { dashboard: { project: {} } },
      domainConfig: { settings: { a: 1 } },
    };
    const store = renderWith(configs);
    act(() => setMyAppConfigs(store, rows(configs)));
    expect(shown()).toEqual([
      'appConfig.ConversionFailedDesc: userConfig.dashboard',
    ]);
  });

  it('tells a superadmin about the domain and public documents too', () => {
    client.is_superadmin = true;
    renderWith({
      domainConfig: { settings: { a: 1 } },
      publicConfigByDomain: {
        default: { settings: { schemaVersion: 9 } },
        other: { settings: { schemaVersion: 9 } },
      },
    });
    expect(shown()).toEqual([
      'appConfig.ConversionFailedDesc: domainConfig.settings',
      'appConfig.SavedByNewerVersionDesc: publicConfigByDomain.default.settings',
    ]);
  });
});
