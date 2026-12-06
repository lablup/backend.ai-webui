import type { Browser } from "@e2e-dev/web";
import type { App } from "e2e";
import { ensureClient } from "./cleanup";

/** The user settings the superadmin's admin/user view switch tours set once seen. */
export const TOUR_SETTINGS = [
  "has_opened_tour_back_to_user_view",
  "has_opened_tour_back_to_admin_settings",
];

// `null` stands for an unset flag: evaluate arguments must be JSON.
type TourFlags = Record<string, boolean | null>;

// The tour flags are account settings in `userConfig.settings` (ADR 0035):
// a localStorage seed never reaches them once the account has a settings document.
const readTourFlags = (browser: Browser): Promise<TourFlags> =>
  browser.evaluate(async (names: string[]) => {
    const data = await (globalThis as any).backendaiclient.query(
      `query { myAppConfigFragmentsByNames(configNames: ["userConfig"]) { config } }`,
      {},
    );
    const raw = data?.myAppConfigFragmentsByNames?.[0]?.config;
    const config = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {});
    return Object.fromEntries(
      names.map((name) => [name, config?.settings?.[name] ?? null]),
    );
  }, TOUR_SETTINGS);

/** The signed-in account's stored tour flags, read from the server. */
export async function readAdminViewSwitchTours(
  app: App,
  browser: Browser,
): Promise<TourFlags> {
  await ensureClient(app, browser);
  return readTourFlags(browser);
}

/**
 * Stores the tour flags of the signed-in account on the server, keeping its
 * other settings; `null` removes a flag. The app reads them on its next
 * full load, so call this before `app.open`.
 */
export async function setAdminViewSwitchTours(
  app: App,
  browser: Browser,
  flags: TourFlags,
) {
  await ensureClient(app, browser);
  await browser.evaluate(async (next: TourFlags) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query { myAppConfigFragmentsByNames(configNames: ["userConfig"]) { config } }`,
      {},
    );
    const raw = data?.myAppConfigFragmentsByNames?.[0]?.config;
    const config = typeof raw === "string" ? JSON.parse(raw) : (raw ?? {});
    const settings = { ...(config?.settings ?? {}) };
    for (const [name, value] of Object.entries(next)) {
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
  }, flags);
}

/** Marks both tours as seen on the server, so they do not cover the header. */
export const markAdminViewSwitchToursSeen = (app: App, browser: Browser) =>
  setAdminViewSwitchTours(
    app,
    browser,
    Object.fromEntries(TOUR_SETTINGS.map((name) => [name, true])),
  );

// TODO(e2e): reaches only an account without `settings` (ADR 0035); move the
// remaining callers to `markAdminViewSwitchToursSeen`.
export const skipAdminViewSwitchTours = (browser: Browser) =>
  browser.addInitScript((names: string[]) => {
    for (const name of names) {
      window.localStorage.setItem(
        `backendaiwebui.settings.user.${name}`,
        "true",
      );
    }
  }, TOUR_SETTINGS);
