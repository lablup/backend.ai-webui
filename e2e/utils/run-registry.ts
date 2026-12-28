/**
 * What this run created on the server, so the global teardown removes exactly
 * that and never another run's live fixtures. Kept in the run's directory
 * under `e2e/.auth/`, which every worker shares and `globalTeardown` deletes.
 */
import { LOGIN_STATE_ROOT, LOGIN_STATE_RUN_ENV } from './login-state';
import type { APIRequestContext, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

function registryFile(
  name: 'created-vfolders.txt' | 'created-users.txt',
): string | undefined {
  const run = process.env[LOGIN_STATE_RUN_ENV];
  if (!run || !/^[\w-]+$/.test(run)) return undefined;
  return path.join(LOGIN_STATE_ROOT, run, name);
}

/** A failed write only costs the note: the age-gated sweep finds it later. */
function append(file: string, line: string): void {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, `${line}\n`);
  } catch {
    // See above.
  }
}

function readLines(file: string | undefined): string[] {
  try {
    return file
      ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

/** False when this process has no usable run id, so nothing is recorded. */
export function runRegistryAvailable(): boolean {
  return registryFile('created-vfolders.txt') !== undefined;
}

/** Notes a folder id as created by this run. */
export function recordCreatedVFolder(id: unknown): void {
  const file = registryFile('created-vfolders.txt');
  if (!file || typeof id !== 'string' || !/^[\w-]+$/.test(id)) return;
  append(file, id);
}

/** The ids of the folders this run created, dashes removed for comparison. */
export function readCreatedVFolders(): Set<string> {
  return new Set(
    readLines(registryFile('created-vfolders.txt')).map(normalizeVFolderId),
  );
}

const USER_CREATION =
  /\b(create_user|adminCreateUserV2|adminBulkCreateUsers\w*)\s*\(/;

/** Notes the `e2e-*` users that a GraphQL request body creates. */
export function recordCreatedUsers(requestBody: string | null): void {
  const file = registryFile('created-users.txt');
  if (!file || !requestBody || !USER_CREATION.test(requestBody)) return;
  // The exact domain: some specs use passwords like `e2e-<id>@Pw`.
  const emails = requestBody.match(/\be2e-[\w.-]+@lablup\.com\b/gi) ?? [];
  new Set(emails).forEach((email) => append(file, email.toLowerCase()));
}

/** The lower-cased emails of the `e2e-*` users this run created. */
export function readCreatedUsers(): Set<string> {
  return new Set(readLines(registryFile('created-users.txt')));
}

/** The manager writes a folder id with or without dashes, by endpoint. */
export function normalizeVFolderId(id: string): string {
  return id.replace(/-/g, '').toLowerCase();
}

const isFolderCreation = (method: string, url: string) =>
  method === 'POST' && /\/folders\/?(\?|$)/.test(url);

const trackedContexts = new WeakSet<BrowserContext>();

/** Records every folder and user the pages of `context` create through the app. */
export function trackCreatedIn(context: BrowserContext): void {
  if (trackedContexts.has(context)) return;
  trackedContexts.add(context);
  context.on('response', (response) => {
    if (!response.ok()) return;
    const request = response.request();
    recordCreatedUsers(request.postData());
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

/** Records every folder and user created through `api.post`; returns `api`. */
export function trackCreatedBy(api: APIRequestContext): APIRequestContext {
  const post = api.post.bind(api);
  api.post = async (url, options) => {
    const response = await post(url, options);
    if (response.ok())
      recordCreatedUsers(JSON.stringify(options?.data ?? null));
    if (response.ok() && isFolderCreation('POST', url)) {
      recordCreatedVFolder((await response.json().catch(() => ({})))?.id);
    }
    return response;
  };
  return api;
}
