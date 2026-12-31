import { redactRequestUrl } from './client';
import { Client, ClientConfig } from './index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const MASK = '********';
const LOG_KEY = 'backendaiwebui.logs';

describe('redactRequestUrl', () => {
  it.each([
    [
      'https://example.com/func/eduapp/credential?sToken=abc%3D%3D',
      `https://example.com/func/eduapp/credential?sToken=${MASK}`,
    ],
    [
      '/func/folders/_/download?file=a%20b.txt&token=abc&archive=true#top',
      `/func/folders/_/download?file=a%20b.txt&token=${MASK}&archive=true#top`,
    ],
    [
      '/a?secret%5Fkey=1&Password=2',
      `/a?secret%5Fkey=${MASK}&Password=${MASK}`,
    ],
    ['/a?token=1&token=2', `/a?token=${MASK}&token=${MASK}`],
  ])('masks the sensitive query values of %s', (url, expected) => {
    expect(redactRequestUrl(url)).toBe(expected);
  });

  it.each([
    'https://example.com/func/folders?group_id=1&path=%2Fa%3Fb',
    '/func/token/list',
    '/a?flag&limit=10',
    '/a?',
    '',
    'http://[bad?%E0%A4%A=1',
  ])('keeps %s as it is', (url) => {
    expect(redactRequestUrl(url)).toBe(url);
  });

  it('masks a sensitive value next to a malformed escape', () => {
    expect(redactRequestUrl('http://[bad?%E0%A4%A=1&token=%ZZ')).toBe(
      `http://[bad?%E0%A4%A=1&token=${MASK}`,
    );
  });
});

describe('request log', () => {
  let stored: Record<string, string>;
  const fetchMock = vi.fn();
  const makeClient = () =>
    new Client(
      new ClientConfig('AKTEST', 'SKTEST', 'https://example.com', 'SESSION'),
      'request-log-test',
    );
  const logs = () => JSON.parse(stored[LOG_KEY] ?? '[]');
  const answer = (status: number, body: unknown) =>
    fetchMock.mockImplementation(
      async () =>
        new Response(JSON.stringify(body), {
          status,
          headers: { 'Content-Type': 'application/json' },
        }),
    );

  beforeEach(() => {
    stored = {};
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored[key] ?? null,
      setItem: (key: string, value: string) => {
        stored[key] = value;
      },
      removeItem: (key: string) => {
        delete stored[key];
      },
    });
    vi.stubGlobal('document', { dispatchEvent: vi.fn() });
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    answer(200, {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends the sToken and stores the URL without it', async () => {
    await makeClient().eduApp.get_user_credential('stoken-value');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://example.com/func/eduapp/credential?sToken=stoken-value',
    );
    expect(logs()[0].requestUrl).toBe(
      `https://example.com/func/eduapp/credential?sToken=${MASK}`,
    );
    expect(JSON.stringify(stored)).not.toContain('stoken-value');
  });

  it('masks the URL of the error it throws', async () => {
    answer(400, { title: 'Bad request' });

    await expect(
      makeClient().eduApp.get_user_credential('stoken-value'),
    ).rejects.toMatchObject({
      requestUrl: `https://example.com/func/eduapp/credential?sToken=${MASK}`,
    });
    expect(JSON.stringify(stored)).not.toContain('stoken-value');
  });

  it('masks the entries stored earlier when the log is next written', async () => {
    stored[LOG_KEY] = JSON.stringify([
      { requestUrl: '/func/a?sToken=old-value&x=1', statusCode: 200 },
      {
        requestUrl: '/server/token-login',
        requestParameters: '{"sToken":"old-value","app":"jupyter"}',
      },
      null,
      { statusCode: 200 },
    ]);
    await makeClient().eduApp.get_user_credential('stoken-value');

    expect(logs().slice(1)).toEqual([
      { requestUrl: `/func/a?sToken=${MASK}&x=1`, statusCode: 200 },
      {
        requestUrl: '/server/token-login',
        requestParameters: `{"sToken":"${MASK}","app":"jupyter"}`,
      },
      null,
      { statusCode: 200 },
    ]);
  });

  it('masks the stored entries once per client', async () => {
    const client = makeClient();
    await client.eduApp.get_user_credential('stoken-value');
    const entry = { requestUrl: '/func/a?sToken=x' };
    stored[LOG_KEY] = JSON.stringify([entry]);
    await client.eduApp.get_user_credential('stoken-value');

    expect(logs()[1]).toEqual(entry);
    await makeClient().eduApp.get_user_credential('stoken-value');
    expect(logs()[2]).toEqual({ requestUrl: `/func/a?sToken=${MASK}` });
  });

  it.each(['{"x":1}', '"text"', '1'])(
    'answers when the stored log is %s',
    async (value) => {
      stored[LOG_KEY] = value;
      await expect(
        makeClient().eduApp.get_user_credential('stoken-value'),
      ).resolves.toEqual({});

      expect(logs()).toHaveLength(1);
    },
  );

  it('stores an email verification without its code', async () => {
    await makeClient().cloud.verify_email('code-value');

    expect(fetchMock.mock.calls[0][1].body).toContain('code-value');
    expect(logs()).toHaveLength(1);
    expect(JSON.stringify(stored)).not.toContain('code-value');
  });

  it('masks the entries it keeps when the storage is full', async () => {
    stored[LOG_KEY] = JSON.stringify(
      ['1', '2', '3'].map((n) => ({ requestUrl: `/func/a?sToken=old-${n}` })),
    );
    const setItem = localStorage.setItem;
    vi.spyOn(localStorage, 'setItem')
      .mockImplementationOnce(() => {
        throw new Error('QuotaExceededError');
      })
      .mockImplementation(setItem);
    await makeClient().eduApp.get_user_credential('stoken-value');

    expect(logs()).toEqual([
      { requestUrl: `/func/a?sToken=${MASK}` },
      { requestUrl: `/func/a?sToken=${MASK}` },
    ]);
  });
});
