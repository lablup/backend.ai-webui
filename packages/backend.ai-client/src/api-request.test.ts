import { Client, ClientConfig } from './index';
import { afterEach, describe, expect, it, vi } from 'vitest';

const makeClient = (mode: 'SESSION' | 'API') =>
  new Client(
    new ClientConfig('AKTEST', 'SKTEST', 'https://example.com', mode),
    'api-request-test',
  );

describe('newSignedRequest', () => {
  it.each(['SESSION', 'API'] as const)(
    'posts GraphQL to /api/admin/gql without a signature (%s)',
    (mode) => {
      const client = makeClient(mode);
      client._loginSessionId = 'stale-session-id';
      const rqst = client.newSignedRequest('POST', '/admin/gql', {
        query: '{ myUser { id } }',
      });

      expect(rqst.uri).toBe('https://example.com/api/admin/gql');
      expect(rqst.headers.get('Authorization')).toBeNull();
      expect(rqst.headers.get('X-BackendAI-SessionID')).toBeNull();
      expect(rqst.headers.get('X-BackendAI-Date')).toBeNull();
    },
  );

  it('puts a REST path below /api/v2', () => {
    const rqst = makeClient('SESSION').newSignedRequest(
      'POST',
      '/domains/search',
      {},
    );

    expect(rqst.uri).toBe('https://example.com/api/v2/domains/search');
  });

  it.each(['/server/token-login', '/server/extend-login-session'])(
    'sends the webserver path %s to the endpoint without a prefix',
    (path) => {
      const rqst = makeClient('SESSION').newSignedRequest('POST', path, {});

      expect(rqst.uri).toBe(`https://example.com${path}`);
    },
  );
});

describe('_wrapWithPromise errors', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const respond = (status: number, contentType: string, body: unknown) => {
    // The client announces soft timeouts on `document`.
    vi.stubGlobal('document', { dispatchEvent: vi.fn() });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(body), {
          status,
          headers: { 'Content-Type': contentType },
        }),
      ),
    );
  };

  it('sends the session cookie', async () => {
    respond(200, 'application/json', { data: {} });
    const client = makeClient('API');

    await client._wrapWithPromise(
      client.newSignedRequest('POST', '/admin/gql', { query: '{a}' }),
    );

    const [, init] = vi.mocked(fetch).mock.calls[0];
    expect(init?.credentials).toBe('include');
  });

  it('reads msg and error_code of a REST 4xx problem', async () => {
    respond(404, 'application/problem+json', {
      type: 'about:blank',
      title: 'Not Found',
      error_code: 'domain_read_not-found',
      msg: 'domain 1 does not exist',
    });
    const client = makeClient('SESSION');

    const error = await client
      ._wrapWithPromise(client.newSignedRequest('GET', '/domains/1'))
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      isError: true,
      statusCode: 404,
      msg: 'domain 1 does not exist',
      description: 'domain 1 does not exist',
      error_code: 'domain_read_not-found',
    });
  });

  it('reads extensions.code of a GraphQL error response', async () => {
    respond(422, 'application/json', {
      errors: [
        {
          message: 'Cannot query field "nope" on type "Query".',
          extensions: { code: 'GRAPHQL_VALIDATION_FAILED' },
        },
      ],
    });
    const client = makeClient('SESSION');

    const error = await client
      ._wrapWithPromise(client.newSignedRequest('POST', '/admin/gql', {}))
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 422,
      msg: 'Cannot query field "nope" on type "Query".',
      error_code: 'GRAPHQL_VALIDATION_FAILED',
    });
  });
});
