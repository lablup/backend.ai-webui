import type { Browser } from "@e2e-dev/web";
import type { App, JsonValue } from "e2e";
import * as fs from "fs";
import * as path from "path";
import { adminPartSelected, assertAdminPart } from "./admin-part";
import { ensureClient, test as cleanupTest } from "./cleanup";

/**
 * Fixtures and the start-of-run sweep for `e2e-agent/admin/` tests that change
 * server-global state on the dedicated admin server (rule 5 of
 * `.claude/rules/e2e-admin-prep-via-api.md`). Every helper here talks to the
 * signed-in admin's in-page `backendaiclient`.
 */

/** Registries a test creates are named `${E2E_REGISTRY_PREFIX}<unique>`. */
export const E2E_REGISTRY_PREFIX = "e2e-agent-registry-";
/** Announcements a test publishes are titled `${E2E_ANNOUNCEMENT_PREFIX}<unique>`. */
export const E2E_ANNOUNCEMENT_PREFIX = "e2e-announcement-";

/** Snapshots not yet restored; a killed run leaves its entries for the next sweep. */
export const RESTORE_JOURNAL = path.resolve(
  process.cwd(),
  ".e2e/admin/restore-journal.json",
);

type JsonObject = { [key: string]: JsonValue };

export type DomainConfigState = {
  domainId: string;
  /** False when the domain had no `domainConfig` document. */
  existed: boolean;
  config: JsonObject;
};

export type ImageResourceLimit = {
  key: string;
  min: string | null;
  max: string | null;
};
export type ImageLabel = { key: string; value: string | null };
export type ImageState = {
  imageId: string;
  resourceLimits: ImageResourceLimit[];
  labels: ImageLabel[];
};

type JournalEntry = {
  id: string;
  /** The API endpoint the snapshot was read from; replayed only against it. */
  server: string;
  recordedAt: string;
} & (
  | { kind: "domainConfig"; state: DomainConfigState }
  | { kind: "image"; state: ImageState }
);

const currentServer = () => process.env.E2E_WEBSERVER_ENDPOINT ?? "";

// ---------------------------------------------------------------- journal

function readJournalFile(): JournalEntry[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(RESTORE_JOURNAL, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (e: any) {
    if (e?.code === "ENOENT") return [];
    throw new Error(`cannot read ${RESTORE_JOURNAL}: ${e?.message ?? e}`);
  }
}

function writeJournalFile(entries: JournalEntry[]) {
  if (entries.length === 0) {
    fs.rmSync(RESTORE_JOURNAL, { force: true });
    return;
  }
  const tmp = `${RESTORE_JOURNAL}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(entries, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, RESTORE_JOURNAL);
}

// Workers share the file: a mkdir lock serializes read-modify-write.
async function withJournal<T>(
  change: (entries: JournalEntry[]) => { entries: JournalEntry[]; result: T },
): Promise<T> {
  const dir = path.dirname(RESTORE_JOURNAL);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const lock = `${RESTORE_JOURNAL}.lock`;
  const deadline = Date.now() + 15_000;
  for (;;) {
    try {
      fs.mkdirSync(lock);
      break;
    } catch (e: any) {
      if (e?.code !== "EEXIST") throw e;
      try {
        if (Date.now() - fs.statSync(lock).mtimeMs > 30_000) {
          fs.rmSync(lock, { recursive: true, force: true });
          continue;
        }
      } catch {
        continue;
      }
      if (Date.now() > deadline) {
        throw new Error(`${lock} is held; remove it if no run is active`);
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  try {
    const { entries, result } = change(readJournalFile());
    writeJournalFile(entries);
    return result;
  } finally {
    fs.rmSync(lock, { recursive: true, force: true });
  }
}

async function recordSnapshot(
  entry: Omit<JournalEntry, "id" | "server" | "recordedAt">,
): Promise<string> {
  const id = `${entry.kind}-${process.pid}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const full = {
    ...entry,
    id,
    server: currentServer(),
    recordedAt: new Date().toISOString(),
  } as JournalEntry;
  await withJournal((entries) => ({
    entries: [...entries, full],
    result: undefined,
  }));
  return id;
}

function forgetSnapshot(id: string) {
  return withJournal((entries) => ({
    entries: entries.filter((e) => e.id !== id),
    result: undefined,
  }));
}

// ------------------------------------------------------- in-page API calls

const isNavigationError = (e: unknown) =>
  /context was destroyed|navigation/i.test(String((e as any)?.message ?? e));

/** Runs `op` with a ready client, once more after a navigation broke it. */
async function withClient<T>(
  app: App,
  browser: Browser,
  op: () => Promise<T>,
): Promise<T> {
  await ensureClient(app, browser);
  try {
    return await op();
  } catch (e) {
    if (!isNavigationError(e)) throw e;
    await ensureClient(app, browser);
    return op();
  }
}

/** The current domain's whole `domainConfig` document, as the admin page reads it. */
export function readDomainConfig(browser: Browser): Promise<DomainConfigState> {
  return browser.evaluate(async () => {
    const client = (globalThis as any).backendaiclient;
    const domainId: string | undefined = client?._config?.domainId;
    if (!domainId) throw new Error("the client holds no domain id");
    const data = await client.query(
      `query($scope: AppConfigScopeRef!) {
        scopedAppConfigFragmentsByNames(scope: $scope, configNames: ["domainConfig"]) {
          id configName config
        }
      }`,
      { scope: { scopeType: "DOMAIN", scopeId: domainId } },
    );
    const rows = data?.scopedAppConfigFragmentsByNames;
    if (!Array.isArray(rows)) {
      throw new Error("the domain app config could not be read");
    }
    const raw = rows.find((r: any) => r?.configName === "domainConfig")?.config;
    const config = typeof raw === "string" ? JSON.parse(raw) : raw;
    const isDoc =
      config !== null && typeof config === "object" && !Array.isArray(config);
    return {
      domainId,
      existed: isDoc,
      config: isDoc ? config : {},
    };
  });
}

/** Replaces the domain's `domainConfig` document (the upsert writes it whole). */
function writeDomainConfig(
  browser: Browser,
  domainId: string,
  config: JsonObject,
): Promise<string> {
  return browser.evaluate(
    async ({ domainId, config }) => {
      const client = (globalThis as any).backendaiclient;
      const data = await client.query(
        `mutation($input: ScopedUpsertAppConfigFragmentsInput!) {
          scopedAtomicBulkUpsertAppConfigFragments(input: $input) {
            items { id configName }
          }
        }`,
        {
          input: {
            scope: { scopeType: "DOMAIN", scopeId: domainId },
            items: [{ configName: "domainConfig", config }],
          },
        },
      );
      if (!data?.scopedAtomicBulkUpsertAppConfigFragments?.items?.length) {
        throw new Error("the domainConfig upsert returned no document");
      }
      return "written";
    },
    { domainId, config },
  );
}

/** An image's resource limits and labels, by image UUID. */
export function readImage(
  browser: Browser,
  imageId: string,
): Promise<ImageState> {
  return browser.evaluate(async (imageId: string) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($id: GlobalIDField!) {
        image_node(id: $id) {
          resource_limits { key min max }
          labels { key value }
        }
      }`,
      { id: btoa(`ImageNode:${imageId}`) },
    );
    const image = data?.image_node;
    if (!image) throw new Error(`image ${imageId} was not found`);
    return {
      imageId,
      resourceLimits: (image.resource_limits ?? [])
        .filter((l: any) => l?.key)
        .map((l: any) => ({
          key: String(l.key),
          min: l.min ?? null,
          max: l.max ?? null,
        })),
      labels: (image.labels ?? [])
        .filter((l: any) => l?.key)
        .map((l: any) => ({ key: String(l.key), value: l.value ?? null })),
    };
  }, imageId);
}

// Same shapes as ManageImageResourceLimitModal and ManageAppsModal write.
function writeImage(browser: Browser, state: ImageState): Promise<string> {
  return browser.evaluate(async (state: ImageState) => {
    const client = (globalThis as any).backendaiclient;
    const resourceLimits: Record<string, Record<string, string>> = {};
    for (const { key, min, max } of state.resourceLimits) {
      const bounds: Record<string, string> = {};
      if (min !== null && min !== "") bounds.min = min;
      if (max !== null && max !== "") bounds.max = max;
      if (Object.keys(bounds).length > 0) resourceLimits[key] = bounds;
    }
    const labels: Record<string, string> = {};
    for (const { key, value } of state.labels) labels[key] = value ?? "";
    const data = await client.query(
      `mutation($id: UUID!, $input: UpdateImageInput!) {
        updateImage(id: $id, input: $input) { item { id } }
      }`,
      {
        id: state.imageId,
        input: {
          resourceLimits,
          ...(Object.keys(labels).length > 0 && { labels }),
        },
      },
    );
    if (!data?.updateImage?.item) {
      throw new Error(`image ${state.imageId} was not updated`);
    }
    return "written";
  }, state);
}

/**
 * Drops the domain relations of every registry the filter matches, then
 * purges it. One line per registry, `failed: …` on an error.
 */
function purgeRegistries(
  browser: Browser,
  match: { equals: string } | { startsWith: string },
): Promise<string> {
  return browser.evaluate(async (match: JsonObject) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($filter: ContainerRegistryV2Filter) {
        adminContainerRegistriesV2(filter: $filter, limit: 100, offset: 0) {
          edges { node {
            entityId registryName
            domains(limit: 100, offset: 0) { edges { node { entityId } } }
          } }
        }
      }`,
      { filter: { registryName: match } },
    );
    const registries = (data?.adminContainerRegistriesV2?.edges ?? [])
      .map((e: any) => e?.node)
      .filter(Boolean);
    if (registries.length === 0) return "already gone";
    const results: string[] = [];
    for (const registry of registries) {
      try {
        const items = (registry.domains?.edges ?? [])
          .map((e: any) => e?.node?.entityId)
          .filter(Boolean)
          .map((domainId: string) => ({
            domainId,
            containerRegistryId: registry.entityId,
          }));
        if (items.length > 0) {
          await client.query(
            `mutation($input: PurgeDomainContainerRegistryRelationsInput!) {
              purgeDomainContainerRegistryRelations(input: $input) {
                items { domainId }
              }
            }`,
            { input: { items } },
          );
        }
        const purged = await client.query(
          `mutation($id: UUID!) {
            adminPurgeContainerRegistryV2(id: $id) { purgedId }
          }`,
          { id: registry.entityId },
        );
        results.push(
          purged?.adminPurgeContainerRegistryV2?.purgedId
            ? `${registry.registryName}: purged`
            : `${registry.registryName}: failed: no purged id`,
        );
      } catch (e: any) {
        results.push(
          `${registry.registryName}: failed: ${e?.statusCode ?? ""} ${
            e?.title ?? e?.message ?? e
          }`,
        );
      }
    }
    return results.join(", ");
  }, match);
}

// ----------------------------------------------------------------- fixtures

const sameJson = (a: JsonValue, b: JsonValue): boolean => {
  const canonical = (v: JsonValue): JsonValue =>
    Array.isArray(v)
      ? v.map(canonical)
      : v !== null && typeof v === "object"
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, canonical((v as JsonObject)[k])]),
          )
        : v;
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
};

async function restoreDomainConfig(browser: Browser, state: DomainConfigState) {
  // A document that did not exist comes back empty: every key was added since.
  const target = state.existed ? state.config : {};
  const current = await readDomainConfig(browser);
  if (current.existed === state.existed && sameJson(current.config, target)) {
    return "unchanged";
  }
  if (!current.existed && !state.existed) return "unchanged";
  return writeDomainConfig(browser, state.domainId, target);
}

async function restoreImage(browser: Browser, state: ImageState) {
  const current = await readImage(browser, state.imageId);
  if (
    sameJson(current.resourceLimits, state.resourceLimits) &&
    sameJson(current.labels, state.labels)
  ) {
    return "unchanged";
  }
  return writeImage(browser, state);
}

export type DomainConfigSnapshot = {
  /**
   * Reads the whole `domainConfig` document and records it for restore. Call
   * it before the test changes System Settings or the announcement; a second
   * call keeps the first snapshot. Throws outside the admin part.
   */
  capture(): Promise<DomainConfigState>;
};

export type ImageSnapshots = {
  /**
   * Reads an image's resource limits and labels (by image UUID) and records
   * them for restore. Call it before the change; a second call for the same
   * image keeps the first snapshot. Throws outside the admin part.
   */
  capture(imageId: string): Promise<ImageState>;
};

type Pending<S> = { journalId: string; state: S };

async function runRestores<S>(
  app: App,
  browser: Browser,
  label: (state: S) => string,
  pending: Pending<S>[],
  restore: (browser: Browser, state: S) => Promise<string>,
) {
  const failures: string[] = [];
  for (const { journalId, state } of pending) {
    try {
      const result = await withClient(app, browser, () =>
        restore(browser, state),
      );
      await forgetSnapshot(journalId);
      console.log(`[admin-cleanup] ${label(state)}: ${result}`);
    } catch (e: any) {
      failures.push(`${label(state)}: ${e?.message ?? e}`);
    }
  }
  if (failures.length > 0) {
    // The journal keeps these entries; the next admin-part run replays them.
    throw new Error(`[admin-cleanup] restore failed: ${failures.join("; ")}`);
  }
}

export const test = cleanupTest.extend<{
  registriesToCleanup: string[];
  domainConfigSnapshot: DomainConfigSnapshot;
  imageSnapshots: ImageSnapshots;
}>({
  // Push the name before the registry is created; teardown runs on failure too.
  registriesToCleanup: async ({ app, browser }, use) => {
    const names: string[] = [];
    await use(names);
    if (names.length === 0) return;
    for (const name of names) {
      const result = await withClient(app, browser, () =>
        purgeRegistries(browser, { equals: name }),
      ).catch((e) => `failed: ${e?.message ?? e}`);
      console.log(`[cleanup] registry ${name}: ${result}`);
    }
  },
  domainConfigSnapshot: async ({ app, browser }, use) => {
    const pending: Pending<DomainConfigState>[] = [];
    await use({
      capture: async () => {
        assertAdminPart("domainConfigSnapshot");
        const state = await withClient(app, browser, () =>
          readDomainConfig(browser),
        );
        if (pending.length === 0) {
          const journalId = await recordSnapshot({
            kind: "domainConfig",
            state,
          });
          pending.push({ journalId, state });
        }
        return state;
      },
    });
    if (pending.length === 0) return;
    await runRestores(
      app,
      browser,
      () => "domainConfig",
      pending,
      restoreDomainConfig,
    );
  },
  imageSnapshots: async ({ app, browser }, use) => {
    const pending: Pending<ImageState>[] = [];
    await use({
      capture: async (imageId: string) => {
        assertAdminPart("imageSnapshots");
        const state = await withClient(app, browser, () =>
          readImage(browser, imageId),
        );
        if (!pending.some((p) => p.state.imageId === imageId)) {
          const journalId = await recordSnapshot({ kind: "image", state });
          pending.push({ journalId, state });
        }
        return state;
      },
    });
    if (pending.length === 0) return;
    // Last captured first, so each image ends at its first snapshot.
    await runRestores(
      app,
      browser,
      (state) => `image ${state.imageId}`,
      [...pending].reverse(),
      restoreImage,
    );
  },
});

// -------------------------------------------------------------------- sweep

/** Takes an `e2e-announcement-*` announcement out of `domainConfig.settings`. */
async function removeE2EAnnouncement(browser: Browser): Promise<string> {
  const state = await readDomainConfig(browser);
  const settings = state.config.settings;
  if (
    settings === null ||
    typeof settings !== "object" ||
    Array.isArray(settings)
  ) {
    return "none";
  }
  const announcement = (settings as JsonObject).announcement;
  const title =
    announcement !== null &&
    typeof announcement === "object" &&
    !Array.isArray(announcement)
      ? (announcement as JsonObject).title
      : undefined;
  if (typeof title !== "string" || !title.startsWith(E2E_ANNOUNCEMENT_PREFIX)) {
    return "none";
  }
  const { announcement: _, ...restSettings } = settings as JsonObject;
  const { settings: __, ...restConfig } = state.config;
  // Same shape as `withAnnouncement`: an empty `settings` is removed.
  const next: JsonObject =
    Object.keys(restSettings).length > 0
      ? { ...restConfig, settings: restSettings }
      : restConfig;
  await writeDomainConfig(browser, state.domainId, next);
  return `removed "${title}"`;
}

/**
 * Start of an admin-part run: replays the restore journal a killed run left
 * (oldest snapshot last, so it wins), purges `e2e-agent-registry-*`
 * registries and removes an `e2e-announcement-*` announcement. A no-op
 * outside the admin part. Throws when a journal entry cannot be replayed,
 * since the server is then in an unknown state.
 */
export async function sweepAdminLeftovers(app: App, browser: Browser) {
  if (!adminPartSelected) return;
  const server = currentServer();
  const entries = readJournalFile()
    .filter((e) => e.server === server)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const failures: string[] = [];
  for (const entry of entries) {
    try {
      const result = await withClient(app, browser, () =>
        entry.kind === "domainConfig"
          ? restoreDomainConfig(browser, entry.state)
          : restoreImage(browser, entry.state),
      );
      await forgetSnapshot(entry.id);
      console.log(`[admin-sweep] journal ${entry.kind}: ${result}`);
    } catch (e: any) {
      failures.push(`${entry.kind} ${entry.id}: ${e?.message ?? e}`);
    }
  }
  const registries = await withClient(app, browser, () =>
    purgeRegistries(browser, { startsWith: E2E_REGISTRY_PREFIX }),
  ).catch((e) => `failed: ${e?.message ?? e}`);
  console.log(`[admin-sweep] registries: ${registries}`);
  const announcement = await withClient(app, browser, () =>
    removeE2EAnnouncement(browser),
  ).catch((e) => `failed: ${e?.message ?? e}`);
  console.log(`[admin-sweep] announcement: ${announcement}`);
  if (failures.length > 0) {
    throw new Error(
      `[admin-sweep] journal replay failed (entries kept in ${RESTORE_JOURNAL}): ${failures.join("; ")}`,
    );
  }
}
