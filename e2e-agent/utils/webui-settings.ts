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
      const rows = json?.data?.myAppConfigs?.items;
      if (!Array.isArray(rows)) return response;
      let row = rows.find((r: any) => r?.name === "domainConfig");
      if (!row) {
        row = { name: "domainConfig", settings: {} };
        rows.push(row);
      }
      row.settings = {
        ...row.settings,
        settings: {
          ...row.settings?.settings,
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
      const rows = json?.data?.myAppConfigs?.items;
      if (!Array.isArray(rows)) return response;
      let row = rows.find((r: any) => r?.name === "userConfig");
      if (!row) {
        row = { name: "userConfig", settings: {} };
        rows.push(row);
      }
      row.settings = {
        ...row.settings,
        settings: { ...row.settings?.settings, ...override },
      };
      return new Response(JSON.stringify(json), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    };
  }, settings);
}

/** The stored value of one account setting (ADR 0035), null when unset. */
export function readUserSetting(browser: Browser, name: string) {
  return browser.evaluate(async (name: string) => {
    const client = (globalThis as any).backendaiclient;
    const me = await client.query(`query { myUser { entityId } }`, {});
    const userId = me.myUser.entityId;
    const read = await client.query(
      `query ($scope: AppConfigFragmentScope!) {
        scopedAppConfigFragments(scope: $scope, limit: 100) {
          items { entityId name settings }
        }
      }`,
      { scope: { userId } },
    );
    const fragment = read.scopedAppConfigFragments.items.find(
      (item: any) => item.name === "userConfig",
    );
    const raw = fragment?.settings;
    const config = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {});
    return (config?.settings?.[name] ?? null) as JsonValue;
  }, name);
}

/**
 * Stores account settings of the signed-in user, keeping the others; null
 * removes a setting. A name listed in `onlyIf` is written only while its
 * stored value still equals that value, so a restore never undoes a change
 * another run made after this one.
 */
export function writeUserSettings(
  browser: Browser,
  values: Record<string, JsonValue>,
  onlyIf: Record<string, JsonValue> = {},
) {
  return browser.evaluate(
    async ({
      values,
      onlyIf,
    }: {
      values: Record<string, JsonValue>;
      onlyIf: Record<string, JsonValue>;
    }) => {
      const client = (globalThis as any).backendaiclient;
      const me = await client.query(`query { myUser { entityId } }`, {});
      const userId = me.myUser.entityId;
      const read = await client.query(
        `query ($scope: AppConfigFragmentScope!) {
        scopedAppConfigFragments(scope: $scope, limit: 100) {
          items { entityId name settings }
        }
      }`,
        { scope: { userId } },
      );
      const fragment = read.scopedAppConfigFragments.items.find(
        (item: any) => item.name === "userConfig",
      );
      const raw = fragment?.settings;
      const config = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {});
      const settings = { ...(config?.settings ?? {}) };
      const written: string[] = [];
      for (const [name, value] of Object.entries(values)) {
        if (
          name in onlyIf &&
          JSON.stringify(settings[name] ?? null) !==
            JSON.stringify(onlyIf[name])
        ) {
          continue;
        }
        if (value === null) delete settings[name];
        else settings[name] = value;
        written.push(name);
      }
      if (written.length === 0) return written;
      if (fragment) {
        await client.query(
          `mutation ($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
          updateAppConfigFragment(id: $id, input: $input) { entityId }
        }`,
          {
            id: fragment.entityId,
            input: { settings: { ...config, settings } },
          },
        );
      } else {
        await client.query(
          `mutation ($input: CreateAppConfigFragmentInput!) {
          createAppConfigFragment(input: $input) { entityId }
        }`,
          {
            input: {
              scope: { userId },
              name: "userConfig",
              settings: { ...config, settings },
            },
          },
        );
      }
      return written;
    },
    { values, onlyIf },
  );
}
