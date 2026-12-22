/**
 * What this run created on the server, so the global teardown removes exactly
 * that and never another run's live fixtures. Kept in the run's directory
 * under `e2e/.auth/`, which every worker shares and `globalTeardown` deletes.
 */
import { LOGIN_STATE_ROOT, LOGIN_STATE_RUN_ENV } from './login-state';
import type { APIRequestContext, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

function registryFile(): string | undefined {
  const run = process.env[LOGIN_STATE_RUN_ENV];
  if (!run || !/^[\w-]+$/.test(run)) return undefined;
  return path.join(LOGIN_STATE_ROOT, run, 'created-vfolders.txt');
}

/** False when this process has no usable run id, so nothing is recorded. */
export function runRegistryAvailable(): boolean {
  return registryFile() !== undefined;
}

/** Notes a folder id as created by this run; a failed write only costs the note. */
export function recordCreatedVFolder(id: unknown): void {
  const file = registryFile();
  if (!file || typeof id !== 'string' || !/^[\w-]+$/.test(id)) return;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, `${id}\n`);
  } catch {
    // The age-gated sweep still finds the folder later.
  }
}

/** The ids of the folders this run created, dashes removed for comparison. */
export function readCreatedVFolders(): Set<string> {
  const file = registryFile();
  try {
    const lines = file ? fs.readFileSync(file, 'utf8').split('\n') : [];
    return new Set(lines.filter(Boolean).map(normalizeVFolderId));
  } catch {
    return new Set();
  }
}

/** The manager writes a folder id with or without dashes, by endpoint. */
export function normalizeVFolderId(id: string): string {
  return id.replace(/-/g, '').toLowerCase();
}

const isFolderCreation = (method: string, url: string) =>
  method === 'POST' && /\/folders\/?(\?|$)/.test(url);

const trackedContexts = new WeakSet<BrowserContext>();

/** Records every folder the pages of `context` create through the app. */
export function trackVFoldersCreatedIn(context: BrowserContext): void {
  if (trackedContexts.has(context)) return;
  trackedContexts.add(context);
  context.on('response', (response) => {
    if (!response.ok()) return;
    const request = response.request();
    if (isFolderCreation(request.method(), response.url())) {
      response
        .json()
        .then((body) => recordCreatedVFolder(body?.id))
        .catch(() => {});
    } else if (/\bcreateVFolder\w*\s*\(/i.test(request.postData() ?? '')) {
      // The create modal's GraphQL mutations answer `{ vfolder { entityId } }`.
      response
        .json()
        .then((body) =>
          createdVFolderIds(body?.data).forEach(recordCreatedVFolder),
        )
        .catch(() => {});
    }
  });
}

/** Every `vfolder.entityId` in a GraphQL answer. */
function createdVFolderIds(data: unknown): string[] {
  if (!data || typeof data !== 'object') return [];
  return Object.entries(data).flatMap(([key, value]) =>
    key === 'vfolder' && typeof value?.entityId === 'string'
      ? [value.entityId]
      : createdVFolderIds(value),
  );
}

/** Records every folder created through `api.post`; returns `api`. */
export function trackVFoldersCreatedBy(
  api: APIRequestContext,
): APIRequestContext {
  const post = api.post.bind(api);
  api.post = async (url, options) => {
    const response = await post(url, options);
    if (response.ok() && isFolderCreation('POST', url)) {
      recordCreatedVFolder((await response.json().catch(() => ({})))?.id);
    }
    return response;
  };
  return api;
}
