import type { Browser } from "@e2e-dev/web";
import type { JsonValue } from "e2e";

/** Domain-scope System Settings keys, as `react/src/helper/webuiSettings.ts` names them. */
export type WebUISettingsOverride = Record<string, JsonValue>;

/**
 * Serves `settings` over the domain's System Settings in every
 * `myAppConfigs` response this page reads, from the next navigation on, so
 * no cluster-wide document is written. A later call wins after a reload.
 */
export async function overrideWebUISettings(
  browser: Browser,
  settings: WebUISettingsOverride,
) {
  await browser.addInitScript((override: WebUISettingsOverride) => {
    const w = window as any;
    w.__e2eAgentWebUISettings = override;
    if (w.__e2eAgentWebUISettingsInstalled) return;
    w.__e2eAgentWebUISettingsInstalled = true;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      const body = init?.body;
      if (typeof body !== "string" || !body.includes("myAppConfigs")) {
        return response;
      }
      let json: any;
      try {
        json = await response.clone().json();
      } catch {
        return response;
      }
      const rows = json?.data?.myAppConfigs;
      if (!Array.isArray(rows)) return response;
      let row = rows.find((r: any) => r?.configName === "domainConfig");
      if (!row) {
        row = { configName: "domainConfig", config: {} };
        rows.push(row);
      }
      row.config = {
        ...row.config,
        settings: {
          ...row.config?.settings,
          ...w.__e2eAgentWebUISettings,
        },
      };
      return new Response(JSON.stringify(json), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    };
  }, settings);
}

/**
 * Serves `settings` over the signed-in user's account settings
 * (`userConfig.settings`, ADR 0035) in every `myAppConfigs` response this
 * page reads, from the next navigation on, so a test starts from a known
 * value whatever an earlier run left on the shared account.
 */
export async function overrideUserSettings(
  browser: Browser,
  settings: WebUISettingsOverride,
) {
  await browser.addInitScript((override: WebUISettingsOverride) => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      const body = init?.body;
      if (typeof body !== "string" || !body.includes("myAppConfigs")) {
        return response;
      }
      let json: any;
      try {
        json = await response.clone().json();
      } catch {
        return response;
      }
      const rows = json?.data?.myAppConfigs;
      if (!Array.isArray(rows)) return response;
      let row = rows.find((r: any) => r?.configName === "userConfig");
      if (!row) {
        row = { configName: "userConfig", config: {} };
        rows.push(row);
      }
      row.config = {
        ...row.config,
        settings: { ...row.config?.settings, ...override },
      };
      return new Response(JSON.stringify(json), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    };
  }, settings);
}

const USER_CONFIG_QUERY = `query {
  myAppConfigFragmentsByNames(configNames: ["userConfig"]) { config }
}`;

/** The stored value of one account setting (ADR 0035), null when unset. */
export function readUserSetting(browser: Browser, name: string) {
  return browser.evaluate(
    async ({ name, query }: { name: string; query: string }) => {
      const data = await (globalThis as any).backendaiclient.query(query, {});
      const raw = data?.myAppConfigFragmentsByNames?.[0]?.config;
      const config = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {});
      return (config?.settings?.[name] ?? null) as JsonValue;
    },
    { name, query: USER_CONFIG_QUERY },
  );
}

/**
 * Stores account settings of the signed-in user, keeping the others; null
 * removes a setting.
 */
export function writeUserSettings(
  browser: Browser,
  values: Record<string, JsonValue>,
) {
  return browser.evaluate(
    async ({
      values,
      query,
    }: {
      values: Record<string, JsonValue>;
      query: string;
    }) => {
      const client = (globalThis as any).backendaiclient;
      const data = await client.query(query, {});
      const raw = data?.myAppConfigFragmentsByNames?.[0]?.config;
      const config = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {});
      const settings = { ...(config?.settings ?? {}) };
      for (const [name, value] of Object.entries(values)) {
        if (value === null) delete settings[name];
        else settings[name] = value;
      }
      await client.query(
        `mutation ($input: MyUpsertAppConfigFragmentsInput!) {
          myAtomicBulkUpsertAppConfigFragments(input: $input) { items { id } }
        }`,
        {
          input: {
            items: [
              { configName: "userConfig", config: { ...config, settings } },
            ],
          },
        },
      );
      return null;
    },
    { values, query: USER_CONFIG_QUERY },
  );
}
