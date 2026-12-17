import type { Browser } from "@e2e-dev/web";
import type { App, JsonValue } from "e2e";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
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
  path.dirname(fileURLToPath(import.meta.url)),
  "../../.e2e/admin/restore-journal.json",
);
const JOURNAL_LOCK = `${RESTORE_JOURNAL}.lock`;

type JsonObject = { [key: string]: JsonValue };

/** One app config document: `domainConfig` at DOMAIN scope or `publicConfigByDomain` at PUBLIC scope. */
export type AppConfigState = {
  configName: "domainConfig" | "publicConfigByDomain";
  scopeType: "DOMAIN" | "PUBLIC";
  /** The domain id for DOMAIN scope, null for PUBLIC. */
  scopeId: string | null;
  /** False when the scope had no such document. */
  existed: boolean;
  config: JsonObject;
  /** The fragment's UUID when it exists; a restore of an absent document purges it. */
  entityId?: string | null;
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

type Snapshot =
  | { kind: "appConfig"; state: AppConfigState }
  | { kind: "image"; state: ImageState };

type JournalEntry = {
  id: string;
  /** The API endpoint origin the snapshot was read from; replayed only against it. */
  server: string;
  recordedAt: string;
  /** The process and module realm that holds the snapshot open. */
  pid: number;
  owner: string;
  /** Set when a teardown restore failed: left for the next sweep. */
  failed?: boolean;
} & Snapshot;

const OWNER = `${process.pid}-${Math.random().toString(36).slice(2, 10)}`;

const normalizeServer = (value: string | undefined) => {
  try {
    return new URL(value ?? "").origin;
  } catch {
    return (value ?? "").replace(/\/+$/, "");
  }
};
const currentServer = () => normalizeServer(process.env.E2E_WEBSERVER_ENDPOINT);

const targetOf = (entry: Snapshot) =>
  entry.kind === "image"
    ? `image:${entry.state.imageId}`
    : `${entry.state.configName}:${entry.state.scopeType}:${entry.state.scopeId ?? ""}`;

// ---------------------------------------------------------------- journal

const isJournalEntry = (e: any): e is JournalEntry =>
  e !== null &&
  typeof e === "object" &&
  typeof e.id === "string" &&
  typeof e.server === "string" &&
  typeof e.recordedAt === "string" &&
  typeof e.state === "object" &&
  e.state !== null &&
  ((e.kind === "image" && typeof e.state.imageId === "string") ||
    (e.kind === "appConfig" &&
      (e.state.configName === "domainConfig" ||
        e.state.configName === "publicConfigByDomain") &&
      ((e.state.scopeType === "DOMAIN" &&
        typeof e.state.scopeId === "string") ||
        (e.state.scopeType === "PUBLIC" && e.state.scopeId === null)) &&
      typeof e.state.existed === "boolean" &&
      typeof e.state.config === "object" &&
      e.state.config !== null));

function readJournalFile(): { entries: JournalEntry[]; invalid: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(RESTORE_JOURNAL, "utf8"));
  } catch (e: any) {
    if (e?.code === "ENOENT") return { entries: [], invalid: 0 };
    throw new Error(`cannot read ${RESTORE_JOURNAL}: ${e?.message ?? e}`, {
      cause: e,
    });
  }
  const list = Array.isArray(parsed) ? parsed : [];
  const entries = list.filter(isJournalEntry);
  return { entries, invalid: list.length - entries.length };
}

function writeJournalFile(entries: JournalEntry[]) {
  if (entries.length === 0) {
    fs.rmSync(RESTORE_JOURNAL, { force: true });
    return;
  }
  const tmp = `${RESTORE_JOURNAL}.${OWNER}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(entries, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, RESTORE_JOURNAL);
}

const isAlive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e: any) {
    return e?.code === "EPERM";
  }
};

const LOCK_HOLDER = path.join(JOURNAL_LOCK, "pid");

/** The pid that holds the journal lock, or null when unknown. */
const lockHolder = (): number | null => {
  try {
    const pid = Number(fs.readFileSync(LOCK_HOLDER, "utf8"));
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
};

/** Removes the lock when its holder is a dead process (or wrote no pid for over 5 s). */
function breakDeadLock() {
  try {
    const holder = lockHolder();
    const stale =
      holder === null
        ? Date.now() - fs.statSync(JOURNAL_LOCK).mtimeMs > 5_000
        : !isAlive(holder);
    if (stale) fs.rmSync(JOURNAL_LOCK, { recursive: true, force: true });
  } catch {
    // Gone already, or released while we looked.
  }
}

// Workers share the file: a mkdir lock, with the holder's pid inside,
// serializes read-modify-write.
async function withJournal<T>(
  change: (entries: JournalEntry[]) => { entries: JournalEntry[]; result: T },
): Promise<T> {
  fs.mkdirSync(path.dirname(RESTORE_JOURNAL), { recursive: true, mode: 0o700 });
  const deadline = Date.now() + 15_000;
  for (;;) {
    try {
      fs.mkdirSync(JOURNAL_LOCK);
      fs.writeFileSync(LOCK_HOLDER, String(process.pid));
      break;
    } catch (e: any) {
      if (e?.code !== "EEXIST") throw e;
      breakDeadLock();
      if (Date.now() > deadline) {
        throw new Error(
          `${JOURNAL_LOCK} is held; remove it if no admin-part run is active`,
          { cause: e },
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  try {
    const { entries: current, invalid } = readJournalFile();
    if (invalid > 0) {
      throw new Error(
        `${RESTORE_JOURNAL} holds ${invalid} malformed entries; fix or remove them`,
      );
    }
    const { entries, result } = change(current);
    writeJournalFile(entries);
    return result;
  } finally {
    fs.rmSync(JOURNAL_LOCK, { recursive: true, force: true });
  }
}

/**
 * Records a snapshot before the change. Throws when another live worker holds
 * an open snapshot of the same target: interleaved restores would undo each
 * other, so such tests run with one worker.
 */
async function recordSnapshot(entry: Snapshot): Promise<string> {
  const id = `${entry.kind}-${OWNER}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const server = currentServer();
  const target = targetOf(entry);
  const full = {
    ...entry,
    id,
    server,
    recordedAt: new Date().toISOString(),
    pid: process.pid,
    owner: OWNER,
  } as JournalEntry;
  await withJournal((entries) => {
    const holder = entries.find(
      (e) =>
        normalizeServer(e.server) === server &&
        targetOf(e) === target &&
        !e.failed &&
        e.owner !== OWNER &&
        typeof e.pid === "number" &&
        isAlive(e.pid),
    );
    if (holder) {
      throw new Error(
        `another worker holds a snapshot of ${target}; run admin-part tests that change it with --workers 1`,
      );
    }
    return { entries: [...entries, full], result: undefined };
  });
  return id;
}

function forgetSnapshot(id: string) {
  return withJournal((entries) => ({
    entries: entries.filter((e) => e.id !== id),
    result: undefined,
  }));
}

function markFailed(id: string) {
  return withJournal((entries) => ({
    entries: entries.map((e) => (e.id === id ? { ...e, failed: true } : e)),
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

/** The signed-in admin's domain id, the DOMAIN scope id the app writes to. */
function currentDomainId(browser: Browser): Promise<string> {
  return browser.evaluate(() => {
    const domainId = (globalThis as any).backendaiclient?._config?.domainId;
    if (typeof domainId !== "string" || !domainId) {
      throw new Error("the client holds no domain id");
    }
    return domainId;
  });
}

/** One whole app config document at an explicit scope. */
export function readAppConfig(
  browser: Browser,
  target: Pick<AppConfigState, "configName" | "scopeType" | "scopeId">,
): Promise<AppConfigState> {
  return browser.evaluate(
    async (target) => {
      const client = (globalThis as any).backendaiclient;
      // A scope holds at most one fragment per definition, so one page reads them all.
      const fields = "items { entityId name settings }";
      const data =
        target.scopeType === "PUBLIC"
          ? await client.query(
              `query { fragments: adminAppConfigFragments(filter: { scopeType: { equals: PUBLIC } }, limit: 100) { ${fields} } }`,
              {},
            )
          : await client.query(
              `query($scope: AppConfigFragmentScope!) { fragments: scopedAppConfigFragments(scope: $scope, limit: 100) { ${fields} } }`,
              {
                scope:
                  target.scopeType === "DOMAIN"
                    ? { domainId: target.scopeId }
                    : { userId: target.scopeId },
              },
            );
      const rows = data?.fragments?.items;
      if (!Array.isArray(rows)) {
        throw new Error(`${target.configName} could not be read`);
      }
      const row = rows.find((r: any) => r?.name === target.configName);
      const raw = row?.settings;
      const config = typeof raw === "string" ? JSON.parse(raw) : raw;
      const isDoc =
        config !== null && typeof config === "object" && !Array.isArray(config);
      return {
        configName: target.configName,
        scopeType: target.scopeType,
        scopeId: target.scopeId,
        existed: isDoc,
        config: isDoc ? config : {},
        entityId: isDoc ? (row?.entityId ?? null) : null,
      };
    },
    {
      configName: target.configName,
      scopeType: target.scopeType,
      scopeId: target.scopeId,
    },
  );
}

/**
 * Replaces one app config document: updates the fragment the scope holds, or
 * creates it when none exists. Capture the document with its snapshot fixture
 * first; throws outside the admin part.
 */
export async function writeAppConfig(
  browser: Browser,
  state: AppConfigState,
  config: JsonObject,
): Promise<string> {
  assertAdminPart("writeAppConfig");
  const current = await readAppConfig(browser, state);
  return browser.evaluate(
    async ({ state, config, entityId }) => {
      const client = (globalThis as any).backendaiclient;
      if (entityId) {
        const data = await client.query(
          `mutation($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
            updateAppConfigFragment(id: $id, input: $input) { entityId }
          }`,
          { id: entityId, input: { settings: config } },
        );
        if (!data?.updateAppConfigFragment?.entityId) {
          throw new Error(
            `the ${state.configName} update returned no document`,
          );
        }
        return "written";
      }
      const data =
        state.scopeType === "PUBLIC"
          ? await client.query(
              `mutation($input: AdminCreateAppConfigFragmentInput!) {
                created: adminCreateAppConfigFragment(input: $input) { entityId }
              }`,
              { input: { name: state.configName, settings: config } },
            )
          : await client.query(
              `mutation($input: CreateAppConfigFragmentInput!) {
                created: createAppConfigFragment(input: $input) { entityId }
              }`,
              {
                input: {
                  scope:
                    state.scopeType === "DOMAIN"
                      ? { domainId: state.scopeId }
                      : { userId: state.scopeId },
                  name: state.configName,
                  settings: config,
                },
              },
            );
      if (!data?.created?.entityId) {
        throw new Error(`the ${state.configName} create returned no document`);
      }
      return "written";
    },
    { state, config, entityId: current.entityId },
  );
}

/** Deletes one app config document, so its scope holds none again. */
function purgeAppConfig(browser: Browser, entityId: string): Promise<string> {
  return browser.evaluate(async (id: string) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `mutation($id: UUID!) { purgeAppConfigFragment(id: $id) { entityId } }`,
      { id },
    );
    if (!data?.purgeAppConfigFragment?.entityId) {
      throw new Error(`app config fragment ${id} was not purged`);
    }
    return "purged";
  }, entityId);
}

/** An image's resource limits and labels by image UUID, or null when it is gone. */
export function readImage(
  browser: Browser,
  imageId: string,
): Promise<ImageState | null> {
  return browser.evaluate(async (imageId: string) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($id: UUID!) {
        image(id: $id) {
          resourceLimits { slotName min max }
          labels { key value }
        }
      }`,
      { id: imageId },
    );
    const image = data?.image;
    if (!image) return null;
    return {
      imageId,
      resourceLimits: (image.resourceLimits ?? [])
        .filter((l: any) => l?.slotName)
        .map((l: any) => ({
          key: String(l.slotName),
          min: l.min ?? null,
          max: l.max ?? null,
        }))
        .sort((a: any, b: any) => a.key.localeCompare(b.key)),
      labels: (image.labels ?? [])
        .filter((l: any) => l?.key)
        .map((l: any) => ({ key: String(l.key), value: l.value ?? null }))
        .sort((a: any, b: any) => a.key.localeCompare(b.key)),
    };
  }, imageId);
}

// Same shapes as ManageImageResourceLimitModal and ManageAppsModal write;
// only the fields given are sent.
function writeImage(
  browser: Browser,
  imageId: string,
  fields: {
    resourceLimits: ImageResourceLimit[] | null;
    labels: ImageLabel[] | null;
  },
): Promise<string> {
  return browser.evaluate(
    async ({ imageId, fields }) => {
      const client = (globalThis as any).backendaiclient;
      const input: Record<string, unknown> = {};
      if (fields.resourceLimits) {
        input.resourceLimits = fields.resourceLimits.map(
          ({ key, min, max }) => ({
            slotName: key,
            min: min === "" ? null : min,
            max: max === "" ? null : max,
          }),
        );
      }
      if (fields.labels) {
        input.labelOverrides = fields.labels.map(({ key, value }) => ({
          key,
          value: value ?? "",
        }));
      }
      const data = await client.query(
        `mutation($id: UUID!, $input: UpdateImageInput!) {
          updateImage(id: $id, input: $input) { entityId }
        }`,
        { id: imageId, input },
      );
      if (!data?.updateImage?.entityId) {
        throw new Error(`image ${imageId} was not updated`);
      }
      return "written";
    },
    { imageId, fields },
  );
}

/**
 * Drops the domain links and the namespaces of every registry the filter
 * matches, then purges it. One line per registry, `failed: …` on an error.
 */
function purgeRegistries(
  browser: Browser,
  match: { equals: string } | { startsWith: string },
): Promise<string> {
  return browser.evaluate(async (match: JsonObject) => {
    const client = (globalThis as any).backendaiclient;
    const data = await client.query(
      `query($filter: AdminContainerRegistryFilter) {
        adminContainerRegistries(filter: $filter, limit: 100) {
          items {
            entityId registryName
            namespaces(orderBy: [{ namespace: ASC }], limit: 100) { items { entityId } }
          }
        }
      }`,
      { filter: { registryName: match } },
    );
    const registries = data?.adminContainerRegistries?.items ?? [];
    if (registries.length === 0) return "already gone";
    const results: string[] = [];
    for (const registry of registries) {
      try {
        const links = await client.query(
          `query($filter: AdminDomainContainerRegistryFilter) {
            adminDomainContainerRegistries(filter: $filter, limit: 100) {
              items { domainId }
            }
          }`,
          { filter: { containerRegistryId: { equals: registry.entityId } } },
        );
        for (const link of links?.adminDomainContainerRegistries?.items ?? []) {
          await client.query(
            `mutation($input: DomainContainerRegistryPairInput!) {
              unlinkDomainContainerRegistry(input: $input) { purgedId }
            }`,
            {
              input: {
                domainId: link.domainId,
                containerRegistryId: registry.entityId,
              },
            },
          );
        }
        for (const namespace of registry.namespaces?.items ?? []) {
          await client.query(
            `mutation($id: UUID!) {
              purgeContainerRegistryNamespace(id: $id) { entityId }
            }`,
            { id: namespace.entityId },
          );
        }
        const purged = await client.query(
          `mutation($id: UUID!) {
            purgeContainerRegistry(id: $id) { entityId }
          }`,
          { id: registry.entityId },
        );
        results.push(
          purged?.purgeContainerRegistry?.entityId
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

// ----------------------------------------------------------------- restores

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

/**
 * Puts the document back, then reads it again to confirm. A document that did
 * not exist is purged again, so the scope holds none, as before the test.
 */
async function restoreAppConfig(browser: Browser, state: AppConfigState) {
  const matches = (current: AppConfigState) =>
    state.existed
      ? current.existed && sameJson(current.config, state.config)
      : !current.existed;
  const current = await readAppConfig(browser, state);
  if (matches(current)) return "unchanged";
  if (state.existed) {
    await writeAppConfig(browser, state, state.config);
  } else {
    if (!current.entityId) {
      throw new Error(`${state.configName} exists but carries no entity id`);
    }
    await purgeAppConfig(browser, current.entityId);
  }
  if (!matches(await readAppConfig(browser, state))) {
    throw new Error(`${state.configName} still differs after the restore`);
  }
  return state.existed ? "restored" : "purged";
}

// Slots with no bounds are not written, so they do not count as a difference.
const bounded = (limits: ImageResourceLimit[]) =>
  limits.filter((l) => (l.min ?? "") !== "" || (l.max ?? "") !== "");

/** Puts back only the fields that differ, then reads again to confirm. */
async function restoreImage(browser: Browser, state: ImageState) {
  const current = await readImage(browser, state.imageId);
  if (!current) {
    // Asked twice, so one bad read does not drop a snapshot.
    if (await readImage(browser, state.imageId)) {
      throw new Error(`image ${state.imageId} read back inconsistently`);
    }
    console.log(
      `[admin-cleanup] WARNING: image ${state.imageId} no longer exists; its snapshot is dropped`,
    );
    return "image gone";
  }
  const limitsDiffer = !sameJson(
    bounded(current.resourceLimits),
    bounded(state.resourceLimits),
  );
  const labelsDiffer = !sameJson(current.labels, state.labels);
  if (!limitsDiffer && !labelsDiffer) return "unchanged";
  await writeImage(browser, state.imageId, {
    resourceLimits: limitsDiffer ? state.resourceLimits : null,
    labels: labelsDiffer ? state.labels : null,
  });
  const after = await readImage(browser, state.imageId);
  if (
    !after ||
    !sameJson(bounded(after.resourceLimits), bounded(state.resourceLimits)) ||
    !sameJson(after.labels, state.labels)
  ) {
    throw new Error(`image ${state.imageId} still differs after the restore`);
  }
  return "restored";
}

const restoreEntry = (browser: Browser, entry: Snapshot) =>
  entry.kind === "image"
    ? restoreImage(browser, entry.state)
    : restoreAppConfig(browser, entry.state);

// ----------------------------------------------------------------- fixtures

export type AppConfigSnapshot = {
  /**
   * Reads the whole document and records it for restore. Call it before the
   * test changes it; a second call keeps the first snapshot. Throws outside
   * the admin part.
   */
  capture(): Promise<AppConfigState>;
};

export type ImageSnapshots = {
  /**
   * Reads an image's resource limits and labels (by image UUID) and records
   * them for restore. Call it before the change; a second call for the same
   * image keeps the first snapshot. Throws outside the admin part.
   */
  capture(imageId: string): Promise<ImageState>;
};

type Pending = { journalId: string } & Snapshot;

async function runRestores(app: App, browser: Browser, pending: Pending[]) {
  // A fresh page drops the app's queued app-config writes from the test's
  // last step, so none lands after the restore.
  await app.open("/summary").catch(() => {});
  const failures: string[] = [];
  for (const entry of pending) {
    const label = targetOf(entry);
    try {
      const result = await withClient(app, browser, () =>
        restoreEntry(browser, entry),
      );
      await forgetSnapshot(entry.journalId);
      console.log(`[admin-cleanup] ${label}: ${result}`);
    } catch (e: any) {
      await markFailed(entry.journalId).catch((err) =>
        console.log(
          `[admin-cleanup] WARNING: could not mark ${label} failed in the journal: ${err?.message ?? err}`,
        ),
      );
      failures.push(`${label}: ${e?.message ?? e}`);
    }
  }
  if (failures.length > 0) {
    // The journal keeps these entries; the next admin-part run replays them.
    throw new Error(`[admin-cleanup] restore failed: ${failures.join("; ")}`);
  }
}

function appConfigFixture(
  what: string,
  targetFor: (
    browser: Browser,
  ) => Promise<Pick<AppConfigState, "configName" | "scopeType" | "scopeId">>,
) {
  return async (
    { app, browser }: { app: App; browser: Browser },
    use: (value: AppConfigSnapshot) => Promise<void>,
  ) => {
    const pending: Pending[] = [];
    await use({
      capture: async () => {
        assertAdminPart(what);
        const state = await withClient(app, browser, async () =>
          readAppConfig(browser, await targetFor(browser)),
        );
        if (pending.length === 0) {
          const entry = { kind: "appConfig" as const, state };
          pending.push({ ...entry, journalId: await recordSnapshot(entry) });
        }
        return state;
      },
    });
    if (pending.length > 0) await runRestores(app, browser, pending);
  };
}

export const test = cleanupTest.extend<{
  registriesToCleanup: string[];
  domainConfigSnapshot: AppConfigSnapshot;
  publicConfigSnapshot: AppConfigSnapshot;
  imageSnapshots: ImageSnapshots;
}>({
  // Push the name before the registry is created; teardown runs on failure too.
  registriesToCleanup: async ({ app, browser }, use) => {
    const names: string[] = [];
    names.push = (...items: string[]) => {
      assertAdminPart("registriesToCleanup");
      return Array.prototype.push.apply(names, items);
    };
    await use(names);
    for (const name of names) {
      const result = await withClient(app, browser, () =>
        purgeRegistries(browser, { equals: name }),
      ).catch((e) => `failed: ${e?.message ?? e}`);
      console.log(`[cleanup] registry ${name}: ${result}`);
    }
  },
  // The domain's `domainConfig` (System Settings rows, the announcement).
  domainConfigSnapshot: appConfigFixture(
    "domainConfigSnapshot",
    async (browser) => ({
      configName: "domainConfig",
      scopeType: "DOMAIN",
      scopeId: await currentDomainId(browser),
    }),
  ),
  // The PUBLIC `publicConfigByDomain` document (pre-login System Settings rows).
  publicConfigSnapshot: appConfigFixture("publicConfigSnapshot", async () => ({
    configName: "publicConfigByDomain",
    scopeType: "PUBLIC",
    scopeId: null,
  })),
  imageSnapshots: async ({ app, browser }, use) => {
    const pending: Pending[] = [];
    await use({
      capture: async (imageId: string) => {
        assertAdminPart("imageSnapshots");
        const state = await withClient(app, browser, () =>
          readImage(browser, imageId),
        );
        if (!state) throw new Error(`image ${imageId} was not found`);
        if (!pending.some((p) => targetOf(p) === `image:${imageId}`)) {
          const entry = { kind: "image" as const, state };
          pending.push({ ...entry, journalId: await recordSnapshot(entry) });
        }
        return state;
      },
    });
    if (pending.length > 0) await runRestores(app, browser, pending);
  },
});

// -------------------------------------------------------------------- sweep

/** Takes an `e2e-announcement-*` announcement out of the domain's `domainConfig.settings`. */
async function removeE2EAnnouncement(browser: Browser): Promise<string> {
  const state = await readAppConfig(browser, {
    configName: "domainConfig",
    scopeType: "DOMAIN",
    scopeId: await currentDomainId(browser),
  });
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
  await writeAppConfig(browser, state, next);
  return `removed "${title}"`;
}

/**
 * Start of an admin-part run: replays the restore journal a killed run left
 * for this server (oldest snapshot last, so it wins), purges
 * `e2e-agent-registry-*` registries and removes an `e2e-announcement-*`
 * announcement. A no-op outside the admin part. Throws when a journal entry
 * cannot be replayed, since the server is then in an unknown state; an entry
 * whose image is gone is dropped with a warning.
 */
export async function sweepAdminLeftovers(app: App, browser: Browser) {
  if (!adminPartSelected) return;
  breakDeadLock();
  const server = currentServer();
  const { entries: all, invalid } = readJournalFile();
  if (invalid > 0) {
    throw new Error(
      `[admin-sweep] ${RESTORE_JOURNAL} holds ${invalid} malformed entries; fix or remove them`,
    );
  }
  const entries = all
    .filter((e) => normalizeServer(e.server) === server)
    // An entry a live run still holds open is that run's to restore.
    .filter((e) => !(e.pid !== process.pid && isAlive(e.pid) && !e.failed))
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const skipped = all.length - entries.length;
  if (skipped > 0) {
    console.log(
      `[admin-sweep] journal: ${skipped} entries belong to another server; left as they are`,
    );
  }
  const failures: string[] = [];
  for (const entry of entries) {
    try {
      const result = await withClient(app, browser, () =>
        restoreEntry(browser, entry),
      );
      await forgetSnapshot(entry.id);
      console.log(`[admin-sweep] journal ${targetOf(entry)}: ${result}`);
    } catch (e: any) {
      failures.push(`${targetOf(entry)} (${entry.id}): ${e?.message ?? e}`);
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
