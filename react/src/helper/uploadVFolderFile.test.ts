import { createUploadFolders, uploadVFolderFile } from './uploadVFolderFile';
import { VFolderFiles } from 'backend.ai-client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The browser build, as the app bundles it: Node would load the Node one.
vi.mock('tus-js-client', () =>
  vi.importActual('tus-js-client/lib.esm/browser/index.js'),
);

const FOLDER = '11111111222233334444555555555555';
const PROXY = 'https://proxy.example.com:6021';
const UPLOADS = `${PROXY}/v1/uploads`;

interface Sent {
  method: string;
  url: string;
  headers: Record<string, string>;
}

interface Answer {
  status: number;
  headers?: Record<string, string>;
  body?: unknown;
}

let sent: Array<Sent> = [];
let answers: Array<Answer | 'offline'> = [];
let issued: Array<string> = [];
let issueErrors: Array<unknown> = [];

class FakeXHR {
  status = 0;
  responseText = '';
  upload = {};
  onload?: () => void;
  onerror?: (error: unknown) => void;
  private request!: Sent;
  private responseHeaders: Record<string, string> = {};

  open(method: string, url: string) {
    this.request = { method, url, headers: {} };
  }
  setRequestHeader(name: string, value: string) {
    this.request.headers[name] = value;
  }
  getResponseHeader(name: string) {
    return this.responseHeaders[name] ?? null;
  }
  send() {
    sent.push(this.request);
    const answer = answers.shift() ?? { status: 500 };
    setTimeout(() => {
      if (answer === 'offline') return this.onerror?.(new Event('error'));
      this.status = answer.status;
      this.responseHeaders = answer.headers ?? {};
      this.responseText = answer.body ? JSON.stringify(answer.body) : '';
      this.onload?.();
    });
  }
  abort() {}
}

const created = (location = 'uploads/abc') => ({
  status: 201,
  headers: { Location: location },
});
const appended = (offset: number) => ({
  status: 204,
  headers: { 'Upload-Offset': String(offset) },
});
const offsetAt = (offset: number, length: number) => ({
  status: 200,
  headers: {
    'Upload-Offset': String(offset),
    'Upload-Length': String(length),
  },
});
const problem = (status: number, msg: string) => ({
  status,
  body: { title: 'Refused', msg },
});

let lifetime = 300_000;
const makeFiles = () =>
  new VFolderFiles({
    requestTimeout: 30_000,
    query: async () => {
      const error = issueErrors.shift();
      if (error) throw error;
      const token = `secret-token-${issued.length + 1}`;
      issued.push(token);
      return {
        issueVFolderFileToken: {
          token,
          url: PROXY,
          expiresAt: new Date(Date.now() + lifetime).toISOString(),
        },
      };
    },
  } as any);

const upload = (
  options: Partial<Parameters<typeof uploadVFolderFile>[0]> = {},
) =>
  uploadVFolderFile({
    files: makeFiles(),
    vfolderId: FOLDER,
    path: './dir/a.txt',
    file: new File(['abcd'], 'a.txt'),
    chunkSize: 1024,
    ...options,
  });

/** The result of an upload, with the delays of its retries passed. */
const settle = async (pending: Promise<void>) => {
  const result = pending.then(
    () => 'uploaded' as const,
    (error: unknown) => error,
  );
  await vi.advanceTimersByTimeAsync(300_000);
  return result;
};

const calls = () => sent.map(({ method, url }) => `${method} ${url}`);
const tokens = () => sent.map(({ headers }) => headers.Authorization);
const metadata = (header: string) =>
  Object.fromEntries(
    header.split(',').map((pair) => {
      const [key, value] = pair.split(' ');
      return [key, Buffer.from(value, 'base64').toString('utf-8')];
    }),
  );

describe('uploadVFolderFile', () => {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(null, { status: 204 }),
  );

  beforeEach(() => {
    sent = [];
    answers = [];
    issued = [];
    issueErrors = [];
    lifetime = 300_000;
    fetchMock.mockClear();
    vi.useFakeTimers();
    vi.stubGlobal('XMLHttpRequest', FakeXHR);
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('creates and appends with the token in the header only', async () => {
    answers = [created(), appended(4)];

    expect(await settle(upload())).toBe('uploaded');

    expect(calls()).toEqual([`POST ${UPLOADS}`, `PATCH ${UPLOADS}/abc`]);
    expect(tokens()).toEqual([
      'Bearer secret-token-1',
      'Bearer secret-token-1',
    ]);
    expect(metadata(sent[0].headers['Upload-Metadata'])).toEqual({
      path: 'dir/a.txt',
    });
    expect(sent.map(({ url }) => url).join()).not.toContain('secret');
  });

  it('asks to overwrite only when told to', async () => {
    answers = [created(), appended(4)];

    await settle(upload({ overwrite: true }));

    expect(metadata(sent[0].headers['Upload-Metadata'])).toEqual({
      path: 'dir/a.txt',
      overwrite: 'true',
    });
  });

  it('completes an empty file at its creation', async () => {
    answers = [created()];

    expect(await settle(upload({ file: new File([], 'a.txt') }))).toBe(
      'uploaded',
    );
    expect(calls()).toEqual([`POST ${UPLOADS}`]);
    expect(sent[0].headers['Upload-Length']).toBe('0');
  });

  it('takes a new token for a request after the old one expired', async () => {
    // Already within the margin: every request issues its own.
    lifetime = 10_000;
    answers = [created(), appended(2), appended(4)];

    expect(await settle(upload({ chunkSize: 2 }))).toBe('uploaded');
    expect(new Set(tokens()).size).toBe(3);
  });

  it('drops a token refused before its expiry and goes on', async () => {
    answers = [
      created(),
      appended(2),
      problem(401, 'token expired'),
      offsetAt(2, 4),
      appended(4),
    ];

    expect(await settle(upload({ chunkSize: 2 }))).toBe('uploaded');
    expect(tokens()).toEqual([
      'Bearer secret-token-1',
      'Bearer secret-token-1',
      'Bearer secret-token-1',
      'Bearer secret-token-2',
      'Bearer secret-token-2',
    ]);
  });

  it('gives up on a second refused token', async () => {
    answers = [
      created(),
      problem(401, 'bad token'),
      offsetAt(0, 4),
      problem(401, 'bad token'),
    ];

    expect(await settle(upload())).toMatchObject({ msg: 'bad token' });
    expect(sent).toHaveLength(4);
  });

  it.each([
    ['an existing name', 409, 'the path exists'],
    ['no permission', 403, 'permission_denied'],
    ['no parent directory', 404, 'no such directory'],
  ])('does not create again for %s', async (_name, status, msg) => {
    answers = [problem(status, msg)];

    const error = await settle(upload());

    expect(error).toMatchObject({ statusCode: status, msg });
    expect(JSON.stringify(error)).not.toContain(PROXY);
    expect(calls()).toEqual([`POST ${UPLOADS}`]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['a locked upload', problem(423, 'upload_locked')],
    ['a server error', problem(500, 'boom')],
    ['a lost connection', 'offline' as const],
    ['a wrong offset', problem(409, 'offset mismatch')],
  ])('resumes after %s', async (_name, failure) => {
    answers = [created(), failure, offsetAt(2, 4), appended(4)];

    expect(await settle(upload())).toBe('uploaded');
    expect(calls()).toEqual([
      `POST ${UPLOADS}`,
      `PATCH ${UPLOADS}/abc`,
      `HEAD ${UPLOADS}/abc`,
      `PATCH ${UPLOADS}/abc`,
    ]);
    expect(sent[3].headers['Upload-Offset']).toBe('2');
  });

  it('reports why a complete upload cannot be moved, and removes it', async () => {
    answers = [created(), problem(409, 'the path exists'), { status: 409 }];

    expect(await settle(upload())).toMatchObject({ msg: 'the path exists' });
    // No second creation after the refused HEAD.
    expect(sent.map(({ method }) => method)).toEqual(['POST', 'PATCH', 'HEAD']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${UPLOADS}/abc`);
    expect(init.method).toBe('DELETE');
  });

  it('names only the origin when the Storage Proxy does not answer', async () => {
    answers = Array.from({ length: 8 }, () => 'offline' as const);

    const error = await settle(upload());

    expect(error).toMatchObject({
      type: 'storage-proxy-unreachable',
      message: `Cannot connect to the Storage Proxy at ${PROXY}`,
    });
    expect(sent).toHaveLength(8);
  });

  it('goes on past the minute a cut append stays locked', async () => {
    answers = [
      created(),
      'offline',
      ...Array.from({ length: 5 }, () => ({ status: 423 })),
      offsetAt(2, 4),
      appended(4),
    ];
    const started = Date.now();
    let done = 0;

    const result = await settle(upload().then(() => void (done = Date.now())));

    expect(result).toBe('uploaded');
    expect(done - started).toBeGreaterThan(60_000);
  });

  it('goes on after the browser was offline, without removing the upload', async () => {
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    setTimeout(() => onLine.mockReturnValue(true), 5000);
    answers = [
      created(),
      'offline',
      'offline',
      'offline',
      offsetAt(2, 4),
      appended(4),
    ];

    expect(await settle(upload())).toBe('uploaded');
    expect(sent.map(({ method }) => method)).toEqual([
      'POST',
      'PATCH',
      'HEAD',
      'HEAD',
      'HEAD',
      'PATCH',
    ]);
    expect(sent[5].headers['Upload-Offset']).toBe('2');
    expect(fetchMock).not.toHaveBeenCalled();
    onLine.mockRestore();
  });

  it('tells a file it cannot read from a Storage Proxy that does not answer', async () => {
    const file = new File(['abcd'], 'a.txt');
    const slice = file.slice.bind(file);
    // The probe reads one byte; the chunk of the upload reads more.
    file.slice = (start, end) =>
      end === 1
        ? ({
            arrayBuffer: () => Promise.reject(new Error('NotReadableError')),
          } as Blob)
        : slice(start, end);
    answers = Array.from({ length: 8 }, () => 'offline' as const);

    expect(await settle(upload({ file }))).toEqual({
      message: 'The file cannot be read. It was moved or changed.',
    });
  });

  it('sends no token to another origin', async () => {
    answers = [created('//other.example.com/v1/uploads/abc')];

    const error = await settle(upload());

    expect(error).toMatchObject({
      message: 'The Storage Proxy gave no valid upload address',
    });
    expect(calls()).toEqual([`POST ${UPLOADS}`]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks again for the first token after a passing failure', async () => {
    issueErrors = [{ statusCode: 502 }, { statusCode: 408 }];
    answers = [created(), appended(4)];

    expect(await settle(upload())).toBe('uploaded');
    expect(issued).toHaveLength(1);
  });

  it('fails at once when the first token is refused', async () => {
    const refused = { msg: 'not allowed', error_code: 'forbidden' };
    issueErrors = [refused];

    expect(await settle(upload())).toBe(refused);
    expect(issued).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('asks for a token again only when the issue failed for a while', async () => {
    const refused = { msg: 'not allowed', error_code: 'forbidden' };
    const files = makeFiles();
    // The first issue gives the address; the next ones fail.
    const token = vi.spyOn(files, 'token');
    const first = files.token(FOLDER, ['upload']);
    await first;
    token.mockReturnValueOnce(first);
    token.mockImplementationOnce(() => Promise.reject(refused));

    expect(await settle(upload({ files }))).toBe(refused);
    expect(sent).toHaveLength(0);

    token.mockReturnValueOnce(first);
    token.mockImplementationOnce(() => Promise.reject({ statusCode: 502 }));
    answers = [created(), appended(4)];
    expect(await settle(upload({ files }))).toBe('uploaded');
  });
});

describe('createUploadFolders', () => {
  it('makes each directory once, parents first, and passes an existing one', async () => {
    const mkdir = vi.fn(async (_id: string, path: string) => {
      if (path === 'data/top') {
        throw {
          statusCode: 409,
          error_code: 'storage-proxy-file_create_conflict',
        };
      }
    });
    const folderOf = createUploadFolders({ mkdir }, FOLDER, 'data');

    await Promise.all(
      ['top/sub/a.txt', 'top/b.txt', 'top/sub/c.txt', 'loose.txt'].map(
        folderOf,
      ),
    );

    expect(mkdir.mock.calls.map(([, path]) => path)).toEqual([
      'data/top',
      'data/top/sub',
    ]);
  });

  it('fails on the 409 of a full volume', async () => {
    const full = {
      statusCode: 409,
      error_code: 'storage-proxy-space_create_conflict',
    };
    const folderOf = createUploadFolders(
      { mkdir: vi.fn().mockRejectedValue(full) },
      FOLDER,
      '.',
    );

    await expect(folderOf('top/a.txt')).rejects.toBe(full);
  });

  it('fails the files below a directory it cannot make, and only those', async () => {
    const refusal = { statusCode: 403, msg: 'permission_denied' };
    const mkdir = vi.fn(async (_id: string, path: string) => {
      if (path === 'locked') throw refusal;
    });
    const folderOf = createUploadFolders({ mkdir }, FOLDER, '.');

    await expect(folderOf('locked/deep/a.txt')).rejects.toBe(refusal);
    await expect(folderOf('open/b.txt')).resolves.toBeUndefined();
    expect(mkdir.mock.calls.map(([, path]) => path)).toEqual([
      'locked',
      'open',
    ]);
  });
});
