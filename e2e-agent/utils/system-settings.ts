import type { Browser } from "@e2e-dev/web";
import type { JsonValue, Locator, Screen } from "e2e";
import {
  type AppConfigState,
  readAppConfig,
  writeAppConfig,
} from "./admin-cleanup";

/**
 * The System Settings page (`/admin/system-settings`) and the `settings`
 * sub-key it saves: `domainConfig.settings` (DOMAIN scope) and
 * `publicConfigByDomain.<domain>.settings` (PUBLIC scope). Writes go through
 * a document the test captured first with `domainConfigSnapshot` /
 * `publicConfigSnapshot` (`admin-cleanup.ts`).
 */

type JsonObject = { [key: string]: JsonValue };
export type SettingsScope = "domain" | "public";

const isObject = (v: unknown): v is JsonObject =>
  v !== null && typeof v === "object" && !Array.isArray(v);

/** The signed-in admin's domain id and name. */
export function currentDomain(
  browser: Browser,
): Promise<{ id: string; name: string }> {
  return browser.evaluate(() => {
    const config = (globalThis as any).backendaiclient?._config;
    if (!config?.domainId || !config?.domainName) {
      throw new Error("the client holds no domain");
    }
    return { id: String(config.domainId), name: String(config.domainName) };
  });
}

async function documentOf(browser: Browser, scope: SettingsScope) {
  const domain = await currentDomain(browser);
  const state = await readAppConfig(
    browser,
    scope === "domain"
      ? { configName: "domainConfig", scopeType: "DOMAIN", scopeId: domain.id }
      : {
          configName: "publicConfigByDomain",
          scopeType: "PUBLIC",
          scopeId: null,
        },
  );
  return { domain, state };
}

const settingsIn = (
  state: AppConfigState,
  scope: SettingsScope,
  domainName: string,
): JsonObject | undefined => {
  const holder =
    scope === "domain" ? state.config : (state.config[domainName] ?? null);
  const settings = isObject(holder) ? holder.settings : undefined;
  return isObject(settings) ? settings : undefined;
};

/** The saved `settings` object of one scope, or undefined when none is saved. */
export async function readSavedSettings(
  browser: Browser,
  scope: SettingsScope,
): Promise<JsonObject | undefined> {
  const { domain, state } = await documentOf(browser, scope);
  return settingsIn(state, scope, domain.name);
}

/** One saved key of a scope's `settings` (undefined when not saved). */
export async function readSavedSetting(
  browser: Browser,
  scope: SettingsScope,
  key: string,
): Promise<JsonValue | undefined> {
  return (await readSavedSettings(browser, scope))?.[key];
}

/** The domain announcement saved beside the settings, if any. */
export async function readSavedAnnouncement(
  browser: Browser,
): Promise<JsonObject | undefined> {
  const value = await readSavedSetting(browser, "domain", "announcement");
  return isObject(value) ? value : undefined;
}

/**
 * Merges `values` into one scope's saved `settings` (other keys and sub-keys
 * stay as read). Capture the document with its snapshot fixture first.
 */
export async function writeSavedSettings(
  browser: Browser,
  scope: SettingsScope,
  values: JsonObject,
): Promise<void> {
  const { domain, state } = await documentOf(browser, scope);
  const settings = { ...settingsIn(state, scope, domain.name), ...values };
  const config: JsonObject =
    scope === "domain"
      ? { ...state.config, settings }
      : {
          ...state.config,
          [domain.name]: {
            ...(isObject(state.config[domain.name])
              ? (state.config[domain.name] as JsonObject)
              : {}),
            settings,
          },
        };
  await writeAppConfig(browser, state, config);
}

// ------------------------------------------------------------------ page

/** One System Settings row, by its setting key. */
export const settingRow = (screen: Screen, key: string): Locator =>
  screen.getByTestId(`webui-setting-${key}`);

/** One settings group, e.g. `session`, `login`. */
export const settingGroup = (screen: Screen, group: string): Locator =>
  screen.getByTestId(`webui-settings-group-${group}`);

/** The dot a row shows while its value differs from the default. */
export const changedMarker = (row: Locator): Locator =>
  row.getByRole("image", "Changed from default");

/** The groups of the page, as `WEBUI_SETTING_GROUPS` orders them. */
export const SETTING_GROUPS = [
  "login",
  "session",
  "appLauncher",
  "environments",
  "storage",
  "deployments",
  "menu",
  "downloads",
  "account",
  "display",
  "diagnostics",
  "plugins",
] as const;
