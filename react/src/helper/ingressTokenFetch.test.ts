/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { fetchOpenAIModels } from '../components/Chat/openAIModels';
import {
  IngressTokenError,
  createIngressFetch,
  ingressAccessOf,
  purgeIngressTokens,
} from './ingressTokenFetch';
import { createMockEnvironment } from 'relay-test-utils';

const actAs = vi.hoisted(() => ({ target: null as object | null }));
vi.mock('./actAs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./actAs')>()),
  getActAsTarget: () => actAs.target,
}));

const NO = { forbidden: 'No permission', actingAs: 'Acting as' };
const APP = 'https://app.example.com';
const ACCESS = { ingressId: 'ing-1', origin: APP };
const URL_OF_APP = `${APP}/v1/models`;

interface Server {
  issued: number;
  purged: string[];
  /** Makes every issue fail with this error. */
  refusal?: { message: string; extensions: { code: string } };
}

const createServer = () => {
  const environment = createMockEnvironment();
  const server: Server = { issued: 0, purged: [] };
  const resolve = (operation: any): any => {
    if (operation.request.node.params.name.includes('Purge')) {
      server.purged.push(operation.request.variables.id);
      return { data: { purgeIngressAccessToken: { fieldId: 'x' } } };
    }
    if (server.refusal) return { data: null, errors: [server.refusal] };
    server.issued += 1;
    return {
      data: {
        createMyIngressAccessToken: {
          token: `secret-${server.issued}`,
          accessToken: { fieldId: `token-${server.issued}` },
        },
      },
    };
  };
  // Relay drops every queued entry of a used function, so each is its own.
  for (let i = 0; i < 20; i++) {
    environment.mock.queueOperationResolver((operation) => resolve(operation));
  }
  return { environment, server };
};

/** The app: answers 401 to the listed tokens. */
const stubApp = (rejected: string[] = []) => {
  const sent: Array<string | null> = [];
  const fetchMock = vi.fn(async (_input: unknown, init?: RequestInit) => {
    const authorization = new Headers(init?.headers).get('Authorization');
    sent.push(authorization);
    return new Response('{"data":[]}', {
      status: rejected.some((t) => authorization === `Bearer ${t}`) ? 401 : 200,
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { sent, fetchMock };
};

beforeEach(() => {
  // A new signed-in client starts with no tokens.
  (globalThis as any).backendaiclient = {};
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  actAs.target = null;
});

describe('ingressAccessOf', () => {
  const frontend = (
    url: string,
    ingressGatewayGroupPurpose: string,
    previousPurpose?: string,
  ) => ({
    ingressId: 'ing-1',
    url,
    ingressGatewayGroupPurpose,
    previousAddress: previousPurpose
      ? { ingressGatewayGroupPurpose: previousPurpose }
      : null,
  });

  it('takes a token only for the authenticated address that is the url', () => {
    const url = `${APP}/`;

    expect(ingressAccessOf(url, [frontend(url, 'AUTHENTICATED')])).toEqual(
      ACCESS,
    );
    expect(ingressAccessOf(url, [frontend(url, 'PUBLIC')])).toBeUndefined();
    // Moving: the url is still the old address.
    expect(
      ingressAccessOf(url, [
        frontend('https://new.example.com/', 'AUTHENTICATED'),
      ]),
    ).toBeUndefined();
    expect(ingressAccessOf(null, [])).toBeUndefined();
  });

  it('goes by the group of the previous address while it is open', () => {
    const url = `${APP}/`;

    // Public to authenticated: the url is still the public address.
    expect(
      ingressAccessOf(url, [frontend(url, 'AUTHENTICATED', 'PUBLIC')]),
    ).toBeUndefined();
    // Authenticated to public: the url is still the authenticated address.
    expect(
      ingressAccessOf(url, [frontend(url, 'PUBLIC', 'AUTHENTICATED')]),
    ).toEqual(ACCESS);
  });

  it('issues and sends no token to a public address still open, then does', async () => {
    const { environment, server } = createServer();
    const { sent } = stubApp();
    const url = `${APP}/`;
    const appFetch = (previousPurpose?: string) =>
      createIngressFetch(
        environment,
        ingressAccessOf(url, [frontend(url, 'AUTHENTICATED', previousPurpose)]),
        NO,
      );

    await appFetch('PUBLIC')(URL_OF_APP);
    expect(server.issued).toBe(0);
    expect(sent).toEqual([null]);

    await appFetch()(URL_OF_APP);
    expect(server.issued).toBe(1);
    expect(sent[1]).toMatch(/^Bearer /);
  });
});

describe('createIngressFetch', () => {
  it('sends no token, and issues none, without access or to another origin', async () => {
    const { environment, server } = createServer();
    const { sent } = stubApp();

    await createIngressFetch(
      environment,
      undefined,
      NO,
    )(URL_OF_APP, {
      headers: { Authorization: '' },
    });
    await createIngressFetch(
      environment,
      ACCESS,
      NO,
    )('https://other.example.com/v1/models', {
      headers: { Authorization: 'Bearer dummy' },
    });

    expect(sent).toEqual(['', 'Bearer dummy']);
    expect(server.issued).toBe(0);
  });

  it('issues one token for requests made at once, and reuses it', async () => {
    const { environment, server } = createServer();
    const { sent } = stubApp();
    const appFetch = createIngressFetch(environment, ACCESS, NO);

    await Promise.all([appFetch(URL_OF_APP), appFetch(URL_OF_APP)]);
    await createIngressFetch(environment, ACCESS, NO)(URL_OF_APP);

    expect(server.issued).toBe(1);
    expect(sent).toEqual([
      'Bearer secret-1',
      'Bearer secret-1',
      'Bearer secret-1',
    ]);
  });

  it('issues again once on a 401, resends the request and purges the old token', async () => {
    const { environment, server } = createServer();
    const { fetchMock, sent } = stubApp(['secret-1']);
    const init = { method: 'POST', body: '{"message":"hi"}' };

    const response = await createIngressFetch(
      environment,
      ACCESS,
      NO,
    )(URL_OF_APP, init);

    expect(response.status).toBe(200);
    expect(sent).toEqual(['Bearer secret-1', 'Bearer secret-2']);
    expect(fetchMock.mock.calls[1][1]?.body).toBe(init.body);
    expect(server.purged).toEqual(['token-1']);
  });

  it('stops at the second 401', async () => {
    const { environment, server } = createServer();
    const { sent } = stubApp(['secret-1', 'secret-2']);

    const response = await createIngressFetch(
      environment,
      ACCESS,
      NO,
    )(URL_OF_APP);

    expect(response.status).toBe(401);
    expect(sent).toHaveLength(2);
    expect(server.issued).toBe(2);
  });

  it('issues once for 401s that arrive together or late', async () => {
    const { environment, server } = createServer();
    stubApp(['secret-1']);
    const appFetch = createIngressFetch(environment, ACCESS, NO);

    await Promise.all([appFetch(URL_OF_APP), appFetch(URL_OF_APP)]);

    expect(server.issued).toBe(2);
    expect(server.purged).toEqual(['token-1']);
  });

  it('replaces a token that is about to expire', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { environment, server } = createServer();
    stubApp();
    const appFetch = createIngressFetch(environment, ACCESS, NO);

    await appFetch(URL_OF_APP);
    vi.setSystemTime(Date.now() + 24 * 60 * 60 * 1000 - 60 * 1000);
    await appFetch(URL_OF_APP);

    expect(server.issued).toBe(2);
    expect(server.purged).toEqual(['token-1']);
  });

  it('keeps the token text out of the Relay store, Web Storage and the console', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map(
      (name) => vi.spyOn(console, name),
    );
    const { environment } = createServer();
    stubApp(['secret-1']);

    await createIngressFetch(environment, ACCESS, NO)(URL_OF_APP);

    const kept = JSON.stringify([
      environment.getStore().getSource().toJSON(),
      { ...localStorage },
      { ...sessionStorage },
      spies.map((spy) => spy.mock.calls),
    ]);
    expect(kept).not.toContain('secret-');
    spies.forEach((spy) => spy.mockRestore());
  });

  it('says why no token was issued, through the model list too', async () => {
    const { environment, server } = createServer();
    const { fetchMock } = stubApp();
    const appFetch = createIngressFetch(environment, ACCESS, NO);

    server.refusal = {
      message: 'forbidden',
      extensions: { code: 'ingress_update_forbidden' },
    };
    await expect(
      fetchOpenAIModels(`${APP}/v1`, undefined, appFetch),
    ).rejects.toMatchObject({ message: 'No permission', isForbidden: true });

    server.refusal = {
      message: 'The server is busy.',
      extensions: { code: 'ingress_create_unavailable' },
    };
    const failure = await appFetch(URL_OF_APP).catch((error) => error);

    expect(failure).toBeInstanceOf(IngressTokenError);
    expect(failure.message).toBe('The server is busy.');
    expect(failure.isForbidden).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('purges on logout, and another signed-in user starts with no token', async () => {
    const { environment, server } = createServer();
    const { sent } = stubApp();
    const appFetch = createIngressFetch(environment, ACCESS, NO);

    await appFetch(URL_OF_APP);
    purgeIngressTokens();
    expect(server.purged).toEqual(['token-1']);

    await appFetch(URL_OF_APP);
    (globalThis as any).backendaiclient = {};
    await appFetch(URL_OF_APP);

    expect(sent).toEqual([
      'Bearer secret-1',
      'Bearer secret-2',
      'Bearer secret-3',
    ]);
  });

  it('says that acting as another user gets no token', async () => {
    const { environment, server } = createServer();
    stubApp();
    actAs.target = { accessKey: 'other' };
    server.refusal = {
      message: 'forbidden',
      extensions: { code: 'ingress_update_forbidden' },
    };

    await expect(
      createIngressFetch(environment, ACCESS, NO)(URL_OF_APP),
    ).rejects.toMatchObject({ message: 'Acting as', isForbidden: true });
  });

  it('purges a token that arrives after logout, and does not keep it', async () => {
    const environment = createMockEnvironment();
    stubApp();
    const request = createIngressFetch(environment, ACCESS, NO)(URL_OF_APP);
    const issue = environment.mock.getMostRecentOperation();

    purgeIngressTokens();
    environment.mock.resolve(issue, {
      data: {
        createMyIngressAccessToken: {
          token: 'late',
          accessToken: { fieldId: 'token-late' },
        },
      },
    });
    await request;

    const purge = environment.mock.getMostRecentOperation();
    expect(purge.request.node.params.name).toBe(
      'ingressTokenFetchPurgeMutation',
    );
    expect(purge.request.variables).toEqual({ id: 'token-late' });
  });
});
