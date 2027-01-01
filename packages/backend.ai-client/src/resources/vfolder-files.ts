import type { Client } from '../client';

/**
 * The folder file API of the Storage Proxy. A file token issued by the manager
 * authenticates each request; tokens stay in this object's memory only.
 */
export type VFolderFileOperation =
  'list' | 'download' | 'mkdir' | 'rename' | 'upload' | 'delete';

export interface VFolderFileToken {
  token: string;
  /** Address of the Storage Proxy to send the token to. */
  url: string;
  expiresAt: string;
}

export interface VFolderFileEntry {
  name: string;
  /** `OTHER` is a symbolic link or a special file: not to enter or read. */
  type: 'FILE' | 'DIRECTORY' | 'OTHER';
  size: number;
  mode: number;
  modified: string;
  /** The name is not UTF-8, so no request can name the entry. */
  invalid_name: boolean;
}

interface FileListResponse {
  entries: Array<{
    name: string;
    invalid_name: boolean;
    type: 'file' | 'directory' | 'symlink' | 'other';
    size: number;
    modified_at: string;
    mode: string;
  }>;
  next_cursor?: string;
}

interface CachedToken {
  issued: Promise<VFolderFileToken>;
  /** Unset while the token is being issued. */
  expiresAt?: number;
}

export interface VFolderDeleteResult {
  deleted: Array<string>;
  failed: Array<{ path: string; error: unknown }>;
}

const EXPIRY_MARGIN_MS = 30_000;
const DELETE_CONCURRENCY = 4;
// Below the 1 MiB of headers a Go server reads: above it the 431 has no CORS.
const MAX_DOWNLOAD_ROUTE_LENGTH = 900_000;

const ISSUE_MUTATION = `mutation ($id: UUID!, $input: IssueVFolderFileTokenInput!) {
  issueVFolderFileToken(id: $id, input: $input) { token url expiresAt }
}`;

const ENTRY_TYPES = {
  file: 'FILE',
  directory: 'DIRECTORY',
  symlink: 'OTHER',
  other: 'OTHER',
} as const;

/** `.`, `./a` and `a//b` as the server takes them: names only, root `.`. */
export function normalizeVFolderPath(path: string): string {
  return (
    path
      .split('/')
      .filter((name) => name !== '' && name !== '.')
      .join('/') || '.'
  );
}

const toUUID = (id: string) =>
  id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');

export class VFolderFiles {
  private client: Client;
  private tokens = new Map<string, CachedToken>();

  constructor(client: Client) {
    this.client = client;
  }

  /** Forget every token, so that none outlives the login that issued it. */
  clearTokens(): void {
    this.tokens.clear();
  }

  /** A token of the folder that allows the operations, issued when needed. */
  token(
    vfolderId: string,
    operations: Array<VFolderFileOperation>,
  ): Promise<VFolderFileToken> {
    const key = this.cacheKey(vfolderId, operations);
    const cached = this.tokens.get(key);
    if (
      cached &&
      (cached.expiresAt === undefined ||
        cached.expiresAt - Date.now() > EXPIRY_MARGIN_MS)
    ) {
      return cached.issued;
    }
    const entry: CachedToken = {
      issued: this.client
        .query<{ issueVFolderFileToken: VFolderFileToken }>(ISSUE_MUTATION, {
          id: toUUID(vfolderId),
          input: { operations },
        })
        .then(
          ({ issueVFolderFileToken }) => {
            entry.expiresAt = Date.parse(issueVFolderFileToken.expiresAt);
            return issueVFolderFileToken;
          },
          (error: unknown) => {
            if (this.tokens.get(key) === entry) this.tokens.delete(key);
            throw error;
          },
        ),
    };
    this.tokens.set(key, entry);
    return entry.issued;
  }

  /**
   * Forget a token the Storage Proxy refused, so that the next `token()` issues
   * a new one. A token that replaced it already is kept.
   */
  discardToken(
    vfolderId: string,
    operations: Array<VFolderFileOperation>,
    issued: Promise<VFolderFileToken>,
  ): void {
    const key = this.cacheKey(vfolderId, operations);
    if (this.tokens.get(key)?.issued === issued) this.tokens.delete(key);
  }

  /**
   * Send a request to the Storage Proxy of the folder, once more with a new
   * token on a 401. A refusal is thrown in the shape of a manager error. That
   * 401 is the token's, never the login session's.
   *
   * @param route - path and query below the Storage Proxy address
   */
  async request(
    vfolderId: string,
    operations: Array<VFolderFileOperation>,
    route: string,
    init: RequestInit = {},
  ): Promise<Response> {
    const issued = this.token(vfolderId, operations);
    let response = await this.send(await issued, route, init);
    if (response.status === 401) {
      this.discardToken(vfolderId, operations, issued);
      response = await this.send(
        await this.token(vfolderId, operations),
        route,
        init,
      );
    }
    if (!response.ok) {
      const problem = (await response.json().catch(() => null)) as {
        type?: string;
        title?: string;
        msg?: string;
        error_code?: string;
      } | null;
      const title =
        problem?.title ?? `${response.status} ${response.statusText}`;
      throw {
        isError: true,
        type: problem?.type ?? 'https://api.backend.ai/probs/server-error',
        statusCode: response.status,
        statusText: response.statusText,
        title,
        msg: problem?.msg,
        message: problem?.msg ?? title,
        description: problem?.msg ?? title,
        error_code: problem?.error_code ?? '',
      };
    }
    return response;
  }

  /** Every entry of a directory, over all the pages of the listing. */
  async list(
    vfolderId: string,
    path: string,
  ): Promise<{ items: Array<VFolderFileEntry> }> {
    const params = new URLSearchParams({ path: normalizeVFolderPath(path) });
    const items: Array<VFolderFileEntry> = [];
    let cursor: string | undefined;
    do {
      if (cursor) params.set('cursor', cursor);
      const response = await this.request(
        vfolderId,
        ['list'],
        `/v1/files?${params.toString()}`,
      );
      const page = (await response.json()) as FileListResponse;
      for (const entry of page.entries) {
        items.push({
          name: entry.name,
          type: ENTRY_TYPES[entry.type],
          size: entry.size,
          mode: parseInt(entry.mode, 8),
          modified: entry.modified_at,
          invalid_name: entry.invalid_name,
        });
      }
      cursor = page.next_cursor;
    } while (cursor);
    return { items };
  }

  /** Make one directory; its parent exists. */
  async mkdir(vfolderId: string, path: string): Promise<void> {
    await this.postJSON(vfolderId, 'mkdir', {
      path: normalizeVFolderPath(path),
    });
  }

  /** Rename an entry within its directory. Nothing is replaced. */
  async rename(
    vfolderId: string,
    path: string,
    newName: string,
  ): Promise<void> {
    const from = normalizeVFolderPath(path);
    const parent = from.slice(0, from.lastIndexOf('/') + 1);
    await this.postJSON(vfolderId, 'rename', {
      path: from,
      new_path: parent + newName,
    });
  }

  /**
   * Delete files and directories with their content. A failure does not stop
   * the others; an entry that does not exist counts as deleted.
   */
  async delete(
    vfolderId: string,
    paths: Array<string>,
  ): Promise<VFolderDeleteResult> {
    // A refused token fails the whole call instead of every path.
    await this.token(vfolderId, ['delete']);
    const result: VFolderDeleteResult = { deleted: [], failed: [] };
    const queue = [...paths];
    const worker = async () => {
      let path: string | undefined;
      while ((path = queue.shift()) !== undefined) {
        const params = new URLSearchParams({
          path: normalizeVFolderPath(path),
          recursive: 'true',
        });
        try {
          await this.request(
            vfolderId,
            ['delete'],
            `/v1/files?${params.toString()}`,
            // No timeout: the server stops deleting when the request ends.
            { method: 'DELETE', signal: null },
          );
          result.deleted.push(path);
        } catch (error) {
          if ((error as { statusCode?: number }).statusCode === 404) {
            result.deleted.push(path);
          } else {
            result.failed.push({ path, error });
          }
        }
      }
    };
    await Promise.all(Array.from({ length: DELETE_CONCURRENCY }, worker));
    return result;
  }

  private async postJSON(
    vfolderId: string,
    operation: 'mkdir' | 'rename',
    body: Record<string, string>,
  ): Promise<void> {
    await this.request(vfolderId, [operation], `/v1/files/${operation}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  /** The content of a file. */
  async content(vfolderId: string, path: string): Promise<Blob> {
    const params = new URLSearchParams({ path: normalizeVFolderPath(path) });
    const response = await this.request(
      vfolderId,
      ['download'],
      `/v1/files/content?${params.toString()}`,
    );
    return response.blob();
  }

  /**
   * An address the browser downloads from with no header: the content of one
   * file, or a zip. The token is in the address, so do not keep or log it.
   *
   * @param isArchive - zip the paths; always so for more than one
   */
  async downloadURL(
    vfolderId: string,
    paths: Array<string>,
    isArchive: boolean = false,
  ): Promise<string> {
    const params = new URLSearchParams(
      paths.map((path) => ['path', normalizeVFolderPath(path)]),
    );
    const route = `${
      isArchive || paths.length > 1 ? '/v1/archives' : '/v1/files/content'
    }?${params.toString()}`;
    if (route.length > MAX_DOWNLOAD_ROUTE_LENGTH) {
      const message =
        'Too many items are selected to download at once. Select fewer.';
      throw {
        isError: true,
        type: 'download-selection-too-large',
        statusCode: 431,
        statusText: 'Request Header Fields Too Large',
        title: message,
        msg: message,
        message,
        description: message,
        error_code: '',
      };
    }
    // Asked first: a browser download does not tell why it was refused, and a
    // HEAD answer has no body to tell it either.
    const response = await this.request(vfolderId, ['download'], route);
    void response.body?.cancel().catch(() => {});
    // The cached token is the one just accepted, a renewed one after a 401.
    const { token, url } = await this.token(vfolderId, ['download']);
    return `${url.replace(/\/+$/, '')}${route}&${new URLSearchParams({ token })}`;
  }

  private cacheKey(
    vfolderId: string,
    operations: Array<VFolderFileOperation>,
  ): string {
    return `${toUUID(vfolderId)}:${[...operations].sort().join(',')}`;
  }

  private async send(
    { token, url }: VFolderFileToken,
    route: string,
    init: RequestInit,
  ): Promise<Response> {
    const target = url.replace(/\/+$/, '') + route;
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    try {
      return await fetch(target, {
        signal: AbortSignal.timeout(this.client.requestTimeout),
        ...init,
        headers,
        credentials: 'omit',
      });
    } catch (error) {
      // The caller's own cancel is not a connection failure.
      if (init.signal?.aborted) throw error;
      // No answer at all, CORS included: the origin alone is safe to show.
      const { origin } = new URL(target);
      const message = `Cannot connect to the Storage Proxy at ${origin}`;
      throw {
        isError: true,
        type: 'storage-proxy-unreachable',
        title: message,
        message,
        origin,
      };
    }
  }
}
