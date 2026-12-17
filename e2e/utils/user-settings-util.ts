import { gqlAdmin } from './admin-api';
import { APP_CONFIG_WRITE_OPERATIONS, waitForGraphQL } from './dashboard-util';
import type { APIRequestContext, Page } from '@playwright/test';

type AccountSettings = Record<string, unknown>;

// The `userConfig.settings` an upsert writes (ADR 0035), or undefined.
const writtenSettings = (variables: any): AccountSettings | undefined => {
  // The update sends the changed top-level keys (`set`) or the whole
  // document (`settings`); the create sends the whole document.
  const document = variables?.input?.set ?? variables?.input?.settings;
  const config = typeof document === 'string' ? JSON.parse(document) : document;
  return config?.settings;
};

/**
 * Resolves when an account settings write whose `settings` pass `matches`
 * lands. Start it before the change: the write is debounced by 500ms.
 */
export const waitForAccountSettingsWrite = (
  page: Page,
  matches: (settings: AccountSettings) => boolean,
  timeout = 15_000,
) =>
  waitForGraphQL(
    page,
    APP_CONFIG_WRITE_OPERATIONS,
    (variables) => {
      const settings = writtenSettings(variables);
      return !!settings && matches(settings);
    },
    timeout,
  );

/** Resolves when a write stores `name` as `value`; `undefined` means removed. */
export const waitForAccountSettingWrite = (
  page: Page,
  name: string,
  value: unknown,
  timeout?: number,
) =>
  waitForAccountSettingsWrite(
    page,
    (settings) =>
      value === undefined
        ? !(name in settings)
        : JSON.stringify(settings[name]) === JSON.stringify(value),
    timeout,
  );

/** Resolves once MainLayout has started the account settings sync. */
export const waitForAccountSettingsSync = (page: Page) =>
  page.waitForFunction(() => (globalThis as any).__mainLayoutReady === true);

// The signed-in account's own `userConfig` fragment, not the merged view.
const readMyUserFragment = async (
  api: APIRequestContext,
): Promise<{
  userId: string;
  fragmentId: string | null;
  config: Record<string, any>;
}> => {
  const data = await gqlAdmin<{ myUser: { entityId: string } }>(
    api,
    `query { myUser { entityId } }`,
  );
  const userId = data.myUser.entityId;
  const read = await gqlAdmin<{
    scopedAppConfigFragments: {
      items: Array<{ entityId: string; name: string; settings: unknown }>;
    };
  }>(
    api,
    `query($scope: AppConfigFragmentScope!) {
      scopedAppConfigFragments(scope: $scope, limit: 100) {
        items { entityId name settings }
      }
    }`,
    { scope: { userId } },
  );
  const fragment = read.scopedAppConfigFragments.items.find(
    (item) => item.name === 'userConfig',
  );
  const parsed =
    typeof fragment?.settings === 'string'
      ? JSON.parse(fragment.settings)
      : fragment?.settings;
  return {
    userId,
    fragmentId: fragment?.entityId ?? null,
    config: parsed && typeof parsed === 'object' ? parsed : {},
  };
};

/** The stored value of account setting `name`; `undefined` when unset. */
export const readAccountSettingViaApi = async (
  api: APIRequestContext,
  name: string,
): Promise<unknown> => (await readMyUserFragment(api)).config.settings?.[name];

/**
 * Stores `value` as account setting `name` of the `api` account, keeping its
 * other settings; `undefined` removes the key. The app picks it up on its
 * next full load.
 */
export const writeAccountSettingViaApi = async (
  api: APIRequestContext,
  name: string,
  value: unknown,
): Promise<void> => {
  const { userId, fragmentId, config } = await readMyUserFragment(api);
  const settings = { ...(config.settings ?? {}) };
  if (value === undefined) delete settings[name];
  else settings[name] = value;
  const document = { ...config, settings };
  if (fragmentId) {
    await gqlAdmin(
      api,
      `mutation($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
        updateAppConfigFragment(id: $id, input: $input) { entityId }
      }`,
      { id: fragmentId, input: { settings: document } },
    );
    return;
  }
  await gqlAdmin(
    api,
    `mutation($input: CreateAppConfigFragmentInput!) {
      createAppConfigFragment(input: $input) { entityId }
    }`,
    { input: { scope: { userId }, name: 'userConfig', settings: document } },
  );
};
