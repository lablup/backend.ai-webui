import { Client, ClientConfig } from './index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const EVENT = 'backend-ai-act-as-refused';
const TARGET = '0d9a2f6e-1b7c-4f3e-9a51-2c8d4e6f7a90';
const dispatchEvent = vi.fn();
const fetchMock = vi.fn();

const answer = (status: number, body: object, type = 'problem+json') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': `application/${type}` },
  });

const problem = (status: number, error_code: string, msg = 'refused') =>
  answer(status, { title: 'Refused', error_code, msg });

const graphql = (status: number, code: string, message: string) =>
  answer(status, { errors: [{ message, extensions: { code } }] }, 'json');

const makeClient = ({ ready = true, actAs = true } = {}) => {
  const client = new Client(
    new ClientConfig('', '', 'https://example.com', 'SESSION'),
    'act-as-refusal-test',
  );
  client.ready = ready;
  client.actAsUserId = actAs ? TARGET : null;
  return client;
};

const send = (client: Client, header?: string, retry = 0) => {
  const request = client.newSignedRequest('GET', '/thing');
  if (header) request.headers.set('X-BackendAI-Act-As', header);
  return client
    ._wrapWithPromise(request, false, null, 0, retry)
    .catch((e) => e);
};

const reasons = () =>
  dispatchEvent.mock.calls
    .filter(([event]) => event.type === EVENT)
    .map(([event]) => event.detail.reason);

beforeEach(() => {
  vi.stubGlobal('document', { dispatchEvent });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('Client act-as refusal', () => {
  it.each([
    [403, 'auth_act_as_forbidden'],
    [404, 'auth_act_as_not-found'],
    [400, 'auth_act_as_bad-request'],
  ])('reports a REST %i %s with the reason', async (status, code) => {
    fetchMock.mockResolvedValue(problem(status, code, 'may not log in'));

    const error = await send(makeClient());

    expect(reasons()).toEqual(['may not log in']);
    expect(error).toMatchObject({ statusCode: status, error_code: code });
  });

  it('reads the code and the reason of a GraphQL answer', async () => {
    fetchMock.mockResolvedValue(
      graphql(403, 'auth_act_as_forbidden', 'may not log in'),
    );

    await send(makeClient());

    expect(reasons()).toEqual(['may not log in']);
  });

  it('does not retry a refused request', async () => {
    fetchMock.mockResolvedValue(problem(403, 'auth_act_as_forbidden'));

    await send(makeClient(), undefined, 2);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(reasons()).toHaveLength(1);
  });

  it.each([
    ['a permission refusal', problem(403, 'generic_forbidden')],
    ['a GraphQL permission refusal', graphql(403, 'user_read_forbidden', 'no')],
    ['a refused password change', problem(403, 'user_update_forbidden')],
    ['a server failure', problem(500, 'auth_act_as_internal-error')],
  ])('does not report %s', async (_name, response) => {
    fetchMock.mockResolvedValue(response);

    await send(makeClient());

    expect(reasons()).toEqual([]);
  });

  it('does not report the support probe', async () => {
    fetchMock.mockResolvedValue(problem(400, 'auth_act_as_bad-request'));

    await send(makeClient(), 'probe');

    expect(reasons()).toEqual([]);
  });

  it.each([
    ['before the sign-in', { ready: false }],
    ['outside an act-as tab', { actAs: false }],
  ])('does not report a request %s', async (_name, options) => {
    fetchMock.mockResolvedValue(problem(403, 'auth_act_as_forbidden'));

    await send(makeClient(options));

    expect(reasons()).toEqual([]);
  });
});
