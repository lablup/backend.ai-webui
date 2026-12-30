import { redactRequestParameters } from './client';
import { Client, ClientConfig } from './index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const MASK = '********';
const LOG_KEY = 'backendaiwebui.logs';
const stored = (params: unknown) =>
  JSON.parse(redactRequestParameters(JSON.stringify(params)) as string);

describe('values stored for a request body', () => {
  it.each([
    [
      'a list of pairs',
      { environ: { entries: [{ name: 'A', value: 'v' }] } },
      { environ: { entries: [{ name: 'A', value: MASK }] } },
    ],
    [
      'pairs with another name field',
      {
        items: [
          { key: 'A', value: 'v' },
          { variable: 'B', value: 'v' },
          { presetId: 'C', value: 'v' },
        ],
      },
      {
        items: [
          { key: 'A', value: MASK },
          { variable: 'B', value: MASK },
          { presetId: 'C', value: MASK },
        ],
      },
    ],
    [
      'a map',
      { config: { environ: { A: 'v', B: 1 }, cpu: 2 } },
      { config: { environ: { A: MASK, B: MASK }, cpu: 2 } },
    ],
    [
      'a map with the names of a pair',
      { environ: { name: 'v', key: 'v', value: 'v' } },
      { environ: { name: MASK, key: MASK, value: MASK } },
    ],
    [
      'the arguments of an action',
      { actions: [{ action: 'a', args: { b: 'v', c: ['v'] } }] },
      { actions: [{ action: 'a', args: { b: MASK, c: [MASK] } }] },
    ],
    [
      'a list inside a map',
      { environ: { entries: ['v'], more: { A: 'v' } } },
      { environ: { entries: [MASK], more: { A: MASK } } },
    ],
    [
      'a map given as text',
      { environ: '{"A":"v"}', envs: 'A=v' },
      { environ: MASK, envs: MASK },
    ],
    [
      'a long text field',
      { script: 'v', bootstrap_script: 'v', bootstrapScript: 'v' },
      { script: MASK, bootstrap_script: MASK, bootstrapScript: MASK },
    ],
    [
      'a file',
      { path: '.a', data: 'v', permission: '644' },
      { path: '.a', data: MASK, permission: '644' },
    ],
    [
      'JSON kept as text',
      { extra: '{"token":"v","region":"r"}' },
      { extra: `{"token":"${MASK}","region":"r"}` },
    ],
    [
      'JSON kept as text twice',
      { extra: JSON.stringify({ more: '[{"token":"v"}]' }) },
      { extra: JSON.stringify({ more: `[{"token":"${MASK}"}]` }) },
    ],
    [
      'text that only looks like JSON',
      { extra: ' {"token":"v"' },
      { extra: MASK },
    ],
  ])('replaces the values of %s', (_name, params, expected) => {
    expect(stored(params)).toEqual(expected);
  });

  it.each([
    { query: '{ keypair { user_id } }', variables: { first: 10 } },
    { query: 'query A($a: Int) { b(a: $a) { c } }', variables: { a: 1 } },
    { filter: { name: { contains: 'a' }, value: 1 }, description: 'text' },
    { data: 'text', name: 'folder', group: 'default' },
    { environ: null, script: null, arguments: '--flag 1', tags: ['a', '1'] },
    { args: { b: 'v' } },
    { extra: '12', note: 'a {b} [c]' },
    { note: '{"a":1}' },
  ])('keeps %j as it is', (params) => {
    expect(stored(params)).toEqual(params);
  });

  describe('text that looks like an address', () => {
    const address = (form: unknown) =>
      `?form=${encodeURIComponent(JSON.stringify(form))}&step=4`;
    const form = (value: string) =>
      address({ name: 'a b&c', envvars: [{ variable: 'A', value }] });

    it('gets the same rules', () => {
      expect(stored({ items: [{ params: form('v') }] })).toEqual({
        items: [{ params: form(MASK) }],
      });
      expect(stored({ params: '?a=1&token=v' })).toEqual({
        params: `?a=1&token=${MASK}`,
      });
      expect(stored({ list: [form('v')] })).toEqual({ list: [form(MASK)] });
    });

    it('reads a value whose punctuation is not encoded', () => {
      const params = stored({
        params:
          '?form={%22name%22:%22a+b%22,%22envs%22:{%22A%22:%22v%22}}&step=4',
      }).params;
      expect(
        JSON.parse(new URLSearchParams(params).get('form') as string),
      ).toEqual({ name: 'a b', envs: { A: MASK } });
      expect(params).toMatch(/&step=4$/);
    });

    it.each(['?form={%22a%22:', '?form=%7B%ZZ', '?form=a%20b%ZZ'])(
      'stores a placeholder for the value of %s, which cannot be read',
      (params) => {
        expect(stored({ params })).toEqual({ params: `?form=${MASK}` });
      },
    );

    it.each([
      address({ name: 'a b&c', size: 1 }),
      '?a=1&b=a%20b#c',
      '?',
      'a?b={c}',
    ])('keeps %s as it is', (params) => {
      expect(stored({ params })).toEqual({ params });
    });

    it('judges a parameter by its name, as a field', () => {
      expect(stored({ params: '?environ={"A":"v"}&a_script=v&b=1' })).toEqual({
        params: `?environ=${MASK}&a_script=${MASK}&b=1`,
      });
    });

    it.each(['?a='.repeat(5000), '?a=?token=v%26b=\ud800'])(
      'never throws (case %#)',
      (params) => {
        expect(stored({ params }).params).toContain(MASK);
      },
    );

    it('gives the same result when applied again', () => {
      const once = redactRequestParameters(
        JSON.stringify({ params: form('v') }),
      );
      expect(redactRequestParameters(once)).toBe(once);
    });
  });

  it('stores what was read from JSON kept as text', () => {
    expect(stored({ extra: '{"envs":{"A":"v"},"envs":null}' })).toEqual({
      extra: '{"envs":null}',
    });
  });

  it('gives the same result when applied again', () => {
    const once = redactRequestParameters(
      JSON.stringify({
        environ: { A: 'v' },
        extra: '{"token":"v"}',
        script: 'v',
      }),
    );
    expect(redactRequestParameters(once)).toBe(once);
  });
});

describe('request log with a private body', () => {
  let store: Record<string, string>;
  const fetchMock = vi.fn();
  const logs = () => JSON.parse(store[LOG_KEY] ?? '[]');
  const send = (secure: boolean, status = 200) => {
    fetchMock.mockImplementation(
      async () =>
        new Response('{}', {
          status,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    const client = new Client(
      new ClientConfig('AKTEST', 'SKTEST', 'https://example.com', 'SESSION'),
      'request-log-test',
    );
    const rqst = client.newSignedRequest('POST', '/a', { b: 1 }, '', secure);
    return { rqst, result: client._wrapWithPromise(rqst) };
  };

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
    });
    vi.stubGlobal('document', { dispatchEvent: vi.fn() });
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores a placeholder and sends the body', async () => {
    const { rqst, result } = send(true);
    await result;

    expect(logs()[0].requestParameters).toBe(MASK);
    expect(rqst.body).not.toBe(MASK);
    expect(fetchMock.mock.calls[0][1].body).toBe(rqst.body);
  });

  it('puts the placeholder on the error it throws', async () => {
    await expect(send(true, 400).result).rejects.toMatchObject({
      requestParameters: MASK,
    });
  });

  it('stores any other body as before', async () => {
    await send(false).result;

    expect(logs()[0].requestParameters).toBe('{"b":1}');
  });

  it('applies the rules to the entries already stored', async () => {
    const { rqst } = send(true);
    store[LOG_KEY] = JSON.stringify(
      [
        rqst.body,
        '{"script":"v"}',
        '{"params":"?a=1&token=v"}',
        'plain text',
        '',
      ].map((requestParameters) => ({ requestUrl: '/a', requestParameters })),
    );
    await send(false).result;

    expect(
      logs()
        .slice(-5)
        .map((log: Record<string, unknown>) => log.requestParameters),
    ).toEqual([
      MASK,
      `{"script":"${MASK}"}`,
      `{"params":"?a=1&token=${MASK}"}`,
      'plain text',
      '',
    ]);
  });
});
