import { Client, ClientConfig, normalizeVFolderPath } from '../index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const FOLDER = '11111111222233334444555555555555';
const PROXY = 'https://proxy.example.com:6021';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type':
        status < 400 ? 'application/json' : 'application/problem+json',
    },
  });

const entry = (name: string, type = 'file') => ({
  name,
  invalid_name: false,
  type,
  size: 5,
  modified_at: '2026-01-02T03:04:05Z',
  mode: '0644',
});

let issuedCount = 0;
let lifetimeMs = 300_000;
const fetchMock = vi.fn();
const dispatchEvent = vi.fn();
let proxyAnswers: Array<() => Promise<Response>> = [];

const issueAnswer = () => {
  issuedCount += 1;
  return json({
    data: {
      issueVFolderFileToken: {
        token: `secret-token-${issuedCount}`,
        url: PROXY,
        expiresAt: new Date(Date.now() + lifetimeMs).toISOString(),
      },
    },
  });
};

const proxyCalls = () =>
  fetchMock.mock.calls.filter(([url]) => String(url).startsWith(PROXY));

const makeClient = () => {
  const client = new Client(
    new ClientConfig('u@example.com', 'pw', 'https://example.com', 'SESSION'),
    'vfolder-files-test',
  );
  client.ready = true;
  return client;
};

describe('VFolderFiles', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    issuedCount = 0;
    lifetimeMs = 300_000;
    proxyAnswers = [];
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (url: string) => {
      if (!url.startsWith(PROXY)) {
        return url.endsWith('/auth/logout') ? json({}) : issueAnswer();
      }
      const answer = proxyAnswers.shift();
      return answer ? answer() : json({ entries: [entry('a.txt')] });
    });
    vi.stubGlobal('fetch', fetchMock);
    dispatchEvent.mockReset();
    vi.stubGlobal('document', { dispatchEvent });
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('asks for a list token and sends it in the header only', async () => {
    const client = makeClient();

    const result = await client.vfolder.list_files('./sub//dir', FOLDER);

    const [, mutation] = fetchMock.mock.calls[0];
    expect(JSON.parse(mutation.body).variables).toEqual({
      id: '11111111-2222-3333-4444-555555555555',
      input: { operations: ['list'] },
    });
    const [url, init] = proxyCalls()[0];
    expect(url).toBe(`${PROXY}/v1/files?path=sub%2Fdir`);
    expect([...init.headers]).toEqual([
      ['authorization', 'Bearer secret-token-1'],
    ]);
    expect(init.credentials).toBe('omit');
    expect(result.items).toEqual([
      {
        name: 'a.txt',
        type: 'FILE',
        size: 5,
        mode: 0o644,
        modified: '2026-01-02T03:04:05Z',
        invalid_name: false,
      },
    ]);
  });

  it('reads every page and converts the entry types', async () => {
    proxyAnswers = [
      async () =>
        json({
          entries: [entry('d', 'directory'), entry('l', 'symlink')],
          next_cursor: 'l',
        }),
      async () => json({ entries: [entry('s', 'other')] }),
    ];

    const { items } = await makeClient().vfolder.list_files('.', FOLDER);

    expect(items.map((item: any) => [item.name, item.type])).toEqual([
      ['d', 'DIRECTORY'],
      ['l', 'OTHER'],
      ['s', 'OTHER'],
    ]);
    expect(proxyCalls()[1][0]).toBe(`${PROXY}/v1/files?path=.&cursor=l`);
  });

  it('shares one issue among concurrent requests and reuses the token', async () => {
    const client = makeClient();

    await Promise.all([
      client.vfolder.list_files('.', FOLDER),
      client.vfolder.list_files('a', FOLDER),
    ]);
    await client.vfolder.list_files('b', FOLDER);

    expect(issuedCount).toBe(1);
  });

  it('issues a new token from 30 seconds before the expiry', async () => {
    const client = makeClient();
    await client.vfolder.list_files('.', FOLDER);

    vi.advanceTimersByTime(271_000);
    await client.vfolder.list_files('a', FOLDER);

    expect(issuedCount).toBe(2);
  });

  it('retries a 401 once with a new token and keeps the login session', async () => {
    const refuse = async () =>
      json(
        { title: 'Unauthorized', error_code: 'auth_authenticate_unauthorized' },
        401,
      );
    proxyAnswers = [refuse];
    const client = makeClient();

    await client.vfolder.list_files('.', FOLDER);
    expect(issuedCount).toBe(2);
    expect(proxyCalls()[1][1].headers.get('Authorization')).toBe(
      'Bearer secret-token-2',
    );

    proxyAnswers = [refuse, refuse];
    await expect(client.vfolder.list_files('.', FOLDER)).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(proxyCalls()).toHaveLength(4);
    expect(dispatchEvent.mock.calls.map(([event]) => event.type)).not.toContain(
      'backend-ai-login-session-expired',
    );
  });

  it('forgets the tokens on logout', async () => {
    const client = makeClient();
    await client.vfolder.list_files('.', FOLDER);

    await client.logout();
    await client.vfolder.list_files('.', FOLDER);

    expect(issuedCount).toBe(2);
  });

  it('forgets the tokens on a token login', async () => {
    const client = makeClient();
    await client.vfolder.list_files('.', FOLDER);

    fetchMock.mockResolvedValueOnce(json({ authenticated: false }));
    await client.token_login('stoken');
    await client.vfolder.list_files('.', FOLDER);

    expect(issuedCount).toBe(2);
  });

  it.each([
    ['a Headers instance', new Headers({ 'Tus-Resumable': '1.0.0' })],
    ['name and value pairs', [['Tus-Resumable', '1.0.0']] as HeadersInit],
  ])('keeps the headers given as %s', async (_form, headers) => {
    await makeClient().vfolder.files.request(FOLDER, ['list'], '/v1/files', {
      headers,
    });

    const sent = proxyCalls()[0][1].headers;
    expect(sent.get('Tus-Resumable')).toBe('1.0.0');
    expect(sent.get('Authorization')).toBe('Bearer secret-token-1');
  });

  it('throws the problem of the Storage Proxy without the token', async () => {
    proxyAnswers = [
      async () =>
        json(
          {
            title: 'Forbidden',
            msg: 'permission_denied',
            error_code: 'storage-proxy-file_read_forbidden',
          },
          403,
        ),
    ];

    const error = await makeClient()
      .vfolder.list_files('.', FOLDER)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 403,
      title: 'Forbidden',
      msg: 'permission_denied',
      message: 'permission_denied',
      error_code: 'storage-proxy-file_read_forbidden',
    });
    expect(JSON.stringify(error)).not.toContain('secret-token');
  });

  it('names only the origin when the Storage Proxy cannot be reached', async () => {
    const consoleSpies = (['log', 'warn', 'error'] as const).map((level) =>
      vi.spyOn(console, level),
    );
    proxyAnswers = [() => Promise.reject(new TypeError('Failed to fetch'))];

    const error = await makeClient()
      .vfolder.list_files('private', FOLDER)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      type: 'storage-proxy-unreachable',
      origin: PROXY,
    });
    expect(JSON.stringify(error)).not.toMatch(/secret-token|private/);
    consoleSpies.forEach((spy) => {
      expect(JSON.stringify(spy.mock.calls)).not.toContain('secret-token');
      spy.mockRestore();
    });
  });

  it("throws the error of the caller's own abort as it is", async () => {
    const abort = new DOMException('aborted', 'AbortError');
    proxyAnswers = [() => Promise.reject(abort)];
    const controller = new AbortController();
    controller.abort();

    await expect(
      makeClient().vfolder.files.request(FOLDER, ['list'], '/v1/files', {
        signal: controller.signal,
      }),
    ).rejects.toBe(abort);
  });

  const noContent = async () => new Response(null, { status: 204 });
  const issuedOperations = () =>
    fetchMock.mock.calls
      .filter(([url]) => !String(url).startsWith(PROXY))
      .map(([, init]) => JSON.parse(init.body).variables.input.operations);
  const sentRequests = () =>
    proxyCalls().map(([url, init]) => [
      init.method,
      url.slice(PROXY.length),
      init.body && JSON.parse(init.body),
    ]);

  it('makes a directory with a mkdir token', async () => {
    proxyAnswers = [noContent];

    await makeClient().vfolder.mkdir('./a/new', FOLDER);

    expect(issuedOperations()).toEqual([['mkdir']]);
    expect(sentRequests()).toEqual([
      ['POST', '/v1/files/mkdir', { path: 'a/new' }],
    ]);
  });

  it('renames within the directory with a rename token', async () => {
    proxyAnswers = [noContent, noContent];
    const client = makeClient();

    await client.vfolder.rename_file('./old', 'new', FOLDER);
    await client.vfolder.rename_file('a/b/old', 'new', FOLDER);

    expect(issuedOperations()).toEqual([['rename']]);
    expect(sentRequests()).toEqual([
      ['POST', '/v1/files/rename', { path: 'old', new_path: 'new' }],
      ['POST', '/v1/files/rename', { path: 'a/b/old', new_path: 'a/b/new' }],
    ]);
  });

  it('throws the reason of a refused rename', async () => {
    proxyAnswers = [
      async () => json({ title: 'Conflict', msg: 'already exists' }, 409),
    ];

    await expect(
      makeClient().vfolder.rename_file('./a', 'b', FOLDER),
    ).rejects.toMatchObject({ statusCode: 409, message: 'already exists' });
  });

  it('deletes each path recursively and reports the failed ones', async () => {
    const answers: Record<string, number> = { denied: 403, gone: 404 };
    fetchMock.mockImplementation(async (url: string) => {
      if (!url.startsWith(PROXY)) return issueAnswer();
      const status = answers[new URL(url).searchParams.get('path') ?? ''];
      return status ? json({ msg: 'no' }, status) : noContent();
    });

    const result = await makeClient().vfolder.delete_files(
      ['./a', './denied', './gone', './b'],
      FOLDER,
    );

    expect(issuedOperations()).toEqual([['delete']]);
    expect(sentRequests().map(([method, route]) => [method, route])).toEqual(
      ['a', 'denied', 'gone', 'b'].map((path) => [
        'DELETE',
        `/v1/files?path=${path}&recursive=true`,
      ]),
    );
    expect(result.deleted.sort()).toEqual(['./a', './b', './gone']);
    expect(result.failed).toMatchObject([
      { path: './denied', error: { statusCode: 403, message: 'no' } },
    ]);
    expect(JSON.stringify(result)).not.toContain('secret-token');
  });

  it('deletes at most four paths at a time', async () => {
    let running = 0;
    let most = 0;
    fetchMock.mockImplementation(async (url: string) => {
      if (!url.startsWith(PROXY)) return issueAnswer();
      most = Math.max(most, ++running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running -= 1;
      return noContent();
    });

    await makeClient().vfolder.delete_files(
      Array.from({ length: 10 }, (_, i) => `f${i}`),
      FOLDER,
    );

    expect(most).toBe(4);
    expect(proxyCalls()).toHaveLength(10);
    // A long recursive deletion is not cut by the request timeout.
    expect(proxyCalls()[0][1].signal).toBeNull();
  });

  it('cleans the path notations of the screens', () => {
    expect(['.', '', './a', 'a/b/', '/a'].map(normalizeVFolderPath)).toEqual([
      '.',
      '.',
      'a',
      'a/b',
      'a',
    ]);
  });

  it('asks for the content of one file, then puts the token in its address', async () => {
    const client = makeClient();
    const cancel = vi.fn();
    proxyAnswers = [async () => new Response(new ReadableStream({ cancel }))];

    const url = await client.vfolder.download_url(['./sub//a.txt'], FOLDER);

    expect(url).toBe(
      `${PROXY}/v1/files/content?path=sub%2Fa.txt&token=secret-token-1`,
    );
    const [, mutation] = fetchMock.mock.calls[0];
    expect(JSON.parse(mutation.body).variables.input).toEqual({
      operations: ['download'],
    });
    // The check sends the header only: a token in both places is refused.
    const [checked, init] = proxyCalls()[0];
    expect(checked).toBe(`${PROXY}/v1/files/content?path=sub%2Fa.txt`);
    expect(init.method).toBeUndefined();
    expect(init.headers.get('authorization')).toBe('Bearer secret-token-1');
    expect(proxyCalls()).toHaveLength(1);
    // The body of the check is not received.
    expect(cancel).toHaveBeenCalled();
  });

  it('zips a folder, and more than one entry, with every path', async () => {
    const client = makeClient();
    const names = ['하위 폴더/한글.txt', 'a#b', '100%', 'c+d', 'e&f=g?h'];

    const folder = await client.vfolder.download_url(['models'], FOLDER, true);
    const many = await client.vfolder.download_url(names, FOLDER);

    expect(folder).toBe(
      `${PROXY}/v1/archives?path=models&token=secret-token-1`,
    );
    const address = new URL(many);
    expect(address.pathname).toBe('/v1/archives');
    expect(address.searchParams.getAll('path')).toEqual(names);
    expect(address.searchParams.getAll('token')).toEqual(['secret-token-1']);
    expect(address.hash).toBe('');
    expect(many).toContain('a%23b&path=100%25&path=c%2Bd&path=e%26f%3Dg%3Fh');
  });

  it('puts the renewed token in the address after a 401', async () => {
    const client = makeClient();
    proxyAnswers = [async () => json({ title: 'Unauthorized' }, 401)];

    const url = await client.vfolder.download_url(['a.txt'], FOLDER);

    expect(url).toBe(
      `${PROXY}/v1/files/content?path=a.txt&token=secret-token-2`,
    );
    expect(proxyCalls()).toHaveLength(2);
  });

  it('sends nothing for a selection too large for one address', async () => {
    const client = makeClient();
    const names = Array.from(
      { length: 1000 },
      (_, i) => `${'가'.repeat(100)}-${i}`,
    );

    const error = await client.vfolder
      .download_url(names, FOLDER)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      isError: true,
      statusCode: 431,
      message:
        'Too many items are selected to download at once. Select fewer.',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('gives no address and no token for a download the server refuses', async () => {
    const client = makeClient();
    proxyAnswers = [
      async () => json({ title: 'Forbidden', msg: 'permission_denied' }, 403),
    ];

    const error = await client.vfolder
      .download_url(['a.txt'], FOLDER)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 403,
      message: 'permission_denied',
    });
    expect(JSON.stringify(error)).not.toContain('secret-token');
  });
});
