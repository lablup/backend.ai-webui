import { type Browser, test as base } from "@e2e-dev/web";
import { ensureClient } from "./cleanup";

/** `userConfig` key of the WebUI Assistant connection (`webUIAssistantPrompt.ts`). */
const CONNECTION_KEY = "webuiAssistant";

/** localStorage key of the device-local "WebUI Assistant" switch in User Settings. */
export const ASSISTANT_SWITCH_STORAGE_KEY =
  "backendaiwebui.settings.user.experimental_webui_assistant";

type Snapshot = { present: boolean; value: unknown };

// The signed-in user's own USER-scope `userConfig` document, or a reason it
// could not be read.
function readUserConfig(browser: Browser) {
  return browser.evaluate(async () => {
    const client = (globalThis as any).backendaiclient;
    if (client?.ready !== true) return { error: "not ready" };
    try {
      const result = await client.query(
        `query ($scope: AppConfigScopeRef!) {
          scopedAppConfigFragmentsByNames(scope: $scope, configNames: ["userConfig"]) {
            config
          }
        }`,
        { scope: { scopeType: "USER", scopeId: client.user_uuid } },
      );
      const config = result?.scopedAppConfigFragmentsByNames?.[0]?.config;
      return { config: (config ?? {}) as Record<string, unknown> };
    } catch (e: any) {
      return { error: `${e?.statusCode} ${e?.title ?? e?.message ?? e}` };
    }
  });
}

/** The saved WebUI Assistant connection of the signed-in user, null when none. */
export async function assistantConnection(browser: Browser) {
  const result = await readUserConfig(browser).catch(() => ({
    error: "evaluate failed",
  }));
  if ("error" in result) return undefined;
  return (result.config?.[CONNECTION_KEY] ?? null) as Record<
    string,
    unknown
  > | null;
}

async function restoreConnection(browser: Browser, snapshot: Snapshot) {
  const current = await readUserConfig(browser);
  if ("error" in current) return `failed: ${current.error}`;
  const config = { ...current.config };
  if (snapshot.present) config[CONNECTION_KEY] = snapshot.value;
  else delete config[CONNECTION_KEY];
  return browser.evaluate(async (next: Record<string, unknown>) => {
    const client = (globalThis as any).backendaiclient;
    try {
      await client.query(
        `mutation ($input: MyUpsertAppConfigFragmentsInput!) {
          myAtomicBulkUpsertAppConfigFragments(input: $input) {
            items { id }
          }
        }`,
        { input: { items: [{ configName: "userConfig", config: next }] } },
      );
      return "restored";
    } catch (e: any) {
      return `failed: ${e?.statusCode} ${e?.title ?? e?.message ?? e}`;
    }
  }, config);
}

/**
 * `assistantConnectionRestore.snapshot()` records the account's saved
 * connection before the flow changes it; after the test, failed or not, it is
 * put back (or removed when there was none). The account is shared, so a
 * test that may connect the assistant must snapshot first.
 */
export const test = base.extend<{
  assistantConnectionRestore: { snapshot: () => Promise<void> };
}>({
  assistantConnectionRestore: async ({ app, browser }, use) => {
    let snapshot: Snapshot | undefined;
    await use({
      snapshot: async () => {
        const result = await readUserConfig(browser);
        if ("error" in result) {
          throw new Error(`could not read userConfig: ${result.error}`);
        }
        snapshot = {
          present: CONNECTION_KEY in result.config,
          value: result.config[CONNECTION_KEY],
        };
      },
    });
    if (!snapshot) return;
    try {
      await ensureClient(app, browser);
    } catch (e) {
      console.log(`[cleanup] the app client never became ready: ${e}`);
      return;
    }
    let result = await restoreConnection(browser, snapshot).catch(
      (e) => `failed: ${e}`,
    );
    if (/context was destroyed|navigation/i.test(result)) {
      await ensureClient(app, browser).catch(() => {});
      result = await restoreConnection(browser, snapshot).catch(
        (e) => `failed: ${e}`,
      );
    }
    console.log(`[cleanup] WebUI Assistant connection: ${result}`);
  },
});
