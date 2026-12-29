import { Client, ClientConfig } from './index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const EVENT = 'backend-ai-login-session-expired';
const dispatchEvent = vi.fn();
const fetchMock = vi.fn();

const problem = (status: number, error_code: string, msg = 'refused') =>
  new Response(JSON.stringify({ title: 'Refused', error_code, msg }), {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  });

const expired = () =>
  problem(401, 'auth_authenticate_unauthorized', 'the session is not valid');

const makeClient = ({ signedIn = true } = {}) => {
  const client = new Client(
    new ClientConfig('', '', 'https://example.com', 'SESSION'),
    'session-expiry-test',
  );
  client.ready = signedIn;
  return client;
};

const request = (client: Client, retry = 0) =>
  client
    ._wrapWithPromise(
      client.newSignedRequest('GET', '/thing'),
      false,
      null,
      0,
      retry,
    )
    .catch((e) => e);

const reportedExpiries = () =>
  dispatchEvent.mock.calls.filter(([event]) => event.type === EVENT).length;

beforeEach(() => {
  vi.stubGlobal('document', { dispatchEvent });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('Client login session expiry', () => {
  it('reports a signed-in request refused as unauthenticated', async () => {
    fetchMock.mockResolvedValue(expired());

    const error = await request(makeClient());

    expect(reportedExpiries()).toBe(1);
    expect(error).toMatchObject({
      isError: true,
      statusCode: 401,
      error_code: 'auth_authenticate_unauthorized',
      description: 'the session is not valid',
    });
  });

  it('reads the code and the reason of a GraphQL answer', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          errors: [
            {
              message: 'the request has no credential',
              extensions: { code: 'auth_authenticate_unauthorized' },
            },
          ],
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await request(makeClient());

    expect(reportedExpiries()).toBe(1);
  });

  it.each([
    ['a wrong password', 401, 'auth_create_unauthorized', 'not valid'],
    [
      'a disallowed client IP',
      401,
      'auth_authenticate_unauthorized',
      '10.0.0.1 is not allowed IP address',
    ],
    ['a permission refusal', 403, 'auth_authenticate_unauthorized', 'no'],
  ])('does not report %s', async (_name, status, code, msg) => {
    fetchMock.mockResolvedValue(problem(status, code, msg));

    await request(makeClient());

    expect(reportedExpiries()).toBe(0);
  });

  it('does not report a request made before the sign-in', async () => {
    fetchMock.mockResolvedValue(expired());

    await request(makeClient({ signedIn: false }));

    expect(reportedExpiries()).toBe(0);
  });

  it('does not report a refused login request', async () => {
    fetchMock.mockResolvedValue(problem(401, 'auth_create_unauthorized'));
    const client = makeClient({ signedIn: false });

    await client.login(undefined, 'password').catch(() => {});

    expect(fetchMock).toHaveBeenCalled();
    expect(reportedExpiries()).toBe(0);
  });

  it('does not report a 401 of the logout or after it', async () => {
    fetchMock.mockImplementation(async () => expired());
    const client = makeClient();

    await client.logout().catch(() => {});
    await request(client);

    expect(reportedExpiries()).toBe(0);
  });

  it('does not retry an expired session', async () => {
    fetchMock.mockResolvedValue(expired());

    await request(makeClient(), 2);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('still retries another failure', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(async () => problem(500, 'internal'));

    const pending = request(makeClient(), 1);
    await vi.advanceTimersByTimeAsync(2000);
    await pending;

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
