import { Client, ClientConfig, vfolderUploadMetadata } from '../index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const FOLDER = '11111111222233334444555555555555';
const PROXY = 'https://proxy.example.com:6021';

interface Call {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: Blob;
}

let calls: Array<Call> = [];
let operations: Array<Array<string>> = [];
let answers: Array<Response | Error> = [];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type':
        status < 400 ? 'application/json' : 'application/problem+json',
    },
  });

const created = (location = 'uploads/abc') =>
  new Response(null, { status: 201, headers: { Location: location } });

const noContent = () => new Response(null, { status: 204 });

const metadata = (header: string) =>
  Object.fromEntries(
    header.split(',').map((pair) => {
      const [key, value] = pair.split(' ');
      return [key, Buffer.from(value, 'base64').toString('utf-8')];
    }),
  );

const makeVFolder = () => {
  const client = new Client(
    new ClientConfig('u@example.com', 'pw', 'https://example.com', 'SESSION'),
    'vfolder-uploads-test',
  );
  client.ready = true;
  return client.vfolder;
};

describe('folder file content', () => {
  beforeEach(() => {
    calls = [];
    operations = [];
    answers = [];
    vi.stubGlobal('document', { dispatchEvent: vi.fn() });
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: any) => {
        if (!url.startsWith(PROXY)) {
          operations.push(JSON.parse(init.body).variables.input.operations);
          return json({
            data: {
              issueVFolderFileToken: {
                token: 'secret-token',
                url: PROXY,
                expiresAt: new Date(Date.now() + 300_000).toISOString(),
              },
            },
          });
        }
        calls.push({
          method: init.method ?? 'GET',
          url,
          headers: Object.fromEntries(init.headers),
          body: init.body,
        });
        const answer = answers.shift() ?? noContent();
        if (answer instanceof Error) throw answer;
        return answer;
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates the upload and appends the content once', async () => {
    answers = [created()];
    const content = new Blob(['한글 내용']);

    await makeVFolder().save_file('./폴더/파일.txt', content, FOLDER);

    expect(operations).toEqual([['upload']]);
    expect(calls.map(({ method, url }) => [method, url])).toEqual([
      ['POST', `${PROXY}/v1/uploads`],
      ['PATCH', `${PROXY}/v1/uploads/abc`],
    ]);
    const [post, patch] = calls;
    expect(post.body).toBeUndefined();
    expect(post.headers).toMatchObject({
      authorization: 'Bearer secret-token',
      'tus-resumable': '1.0.0',
      'upload-length': String(content.size),
    });
    expect(metadata(post.headers['upload-metadata'])).toEqual({
      path: '폴더/파일.txt',
    });
    expect(patch.headers).toMatchObject({
      'tus-resumable': '1.0.0',
      'upload-offset': '0',
      'content-type': 'application/offset+octet-stream',
    });
    expect(patch.body).toBe(content);
  });

  it('asks to overwrite only when told to', async () => {
    answers = [created()];

    await makeVFolder().save_file('a.txt', new Blob(['x']), FOLDER, true);

    expect(metadata(calls[0].headers['upload-metadata'])).toEqual({
      path: 'a.txt',
      overwrite: 'true',
    });
    expect(vfolderUploadMetadata('./a.txt')).toEqual({ path: 'a.txt' });
  });

  it('completes an empty file at its creation', async () => {
    answers = [created()];

    await makeVFolder().save_file('a.txt', new Blob(), FOLDER);

    expect(calls.map((call) => call.method)).toEqual(['POST']);
    expect(calls[0].headers['upload-length']).toBe('0');
  });

  it('throws the refusal of a name that exists', async () => {
    answers = [json({ title: 'Conflict', msg: 'the path exists' }, 409)];

    await expect(
      makeVFolder().save_file('a.txt', new Blob(), FOLDER),
    ).rejects.toMatchObject({ statusCode: 409, msg: 'the path exists' });
    expect(calls).toHaveLength(1);
  });

  it('ends the upload of a failed append and throws its error', async () => {
    answers = [
      created(),
      json({ title: 'Conflict', msg: 'insufficient_storage' }, 409),
      new TypeError('Failed to fetch'),
    ];

    const error = await makeVFolder()
      .save_file('a.txt', new Blob(['x']), FOLDER)
      .catch((e: unknown) => e);

    expect(error).toMatchObject({ msg: 'insufficient_storage' });
    expect(JSON.stringify(error)).not.toContain('secret-token');
    expect(calls[2]).toMatchObject({
      method: 'DELETE',
      url: `${PROXY}/v1/uploads/abc`,
    });
    expect(calls[2].headers['tus-resumable']).toBe('1.0.0');
  });

  it.each([
    'https://other.example.com/v1/uploads/abc',
    '//other.example.com/v1/uploads/abc',
    '/v1/files/abc',
    'uploads/abc/def',
    '',
  ])('appends nothing to the upload address "%s"', async (location) => {
    answers = [created(location)];

    await expect(
      makeVFolder().save_file('a.txt', new Blob(['x']), FOLDER),
    ).rejects.toMatchObject({ isError: true });
    expect(calls).toHaveLength(1);
  });

  it('reads a file with a download token in the header only', async () => {
    answers = [new Response('내용')];

    const content = await makeVFolder().read_file('./dir/파일.txt', FOLDER);

    expect(await content.text()).toBe('내용');
    expect(operations).toEqual([['download']]);
    expect(calls[0].url).toBe(
      `${PROXY}/v1/files/content?path=${encodeURIComponent('dir/파일.txt')}`,
    );
    expect(calls[0].headers.authorization).toBe('Bearer secret-token');
  });
});
