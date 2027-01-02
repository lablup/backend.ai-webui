/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// The real client on a stubbed `fetch`: what each server answer turns into.
import { createBackendAIClient } from '../helper/loginSessionAuth';
import { useActAsSupport } from './useActAsSupport';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { Client, ClientConfig } from 'backend.ai-client';

const signedIn = vi.hoisted(() => ({ client: null as any }));
vi.mock('./index', () => ({
  useSuspendedBackendaiClient: () => signedIn.client,
}));

const HEADER = 'X-BackendAI-Act-As';
const fetchMock = vi.fn();

const answer = (status: number, body: object) => async () =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type':
        status < 400 ? 'application/json' : 'application/problem+json',
    },
  });
const refused = (status: number, error_code: string) =>
  answer(status, { title: 'refused', error_code, msg: 'refused' });
const readsHeader = refused(400, 'auth_act_as_bad-request');
const networkFailure = async () => {
  throw new TypeError('Failed to fetch');
};

const render = (isSuperAdmin = true, queryClient = new QueryClient()) =>
  renderHook(() => useActAsSupport(isSuperAdmin), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

const settled = (queryClient: QueryClient) =>
  waitFor(() => {
    expect(fetchMock).toHaveBeenCalled();
    expect(queryClient.isFetching()).toBe(0);
  });

describe('useActAsSupport', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal('BackendAIClient', Client);
    vi.stubGlobal('BackendAIClientConfig', ClientConfig);
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    signedIn.client = createBackendAIClient(
      'admin@lablup.com',
      'password',
      'http://mock-manager',
    ).client;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is true when the server rejects the value, sent on that request only', async () => {
    fetchMock.mockImplementation(readsHeader);

    const { result } = render();

    await waitFor(() => expect(result.current).toBe(true));
    const [uri, request] = fetchMock.mock.calls[0];
    expect(uri).toBe('http://mock-manager/api/admin/gql');
    expect(request.headers.get(HEADER)).toBe('probe');
    expect(signedIn.client.actAsUserId).toBeNull();
    expect(
      signedIn.client
        .newSignedRequest('GET', '/folders', null)
        .headers.has(HEADER),
    ).toBe(false);
  });

  it.each([
    [
      'a 200 of a server that ignores the header',
      answer(200, { data: { myUser: { entityId: 'admin' } } }),
    ],
    ['another 400', refused(400, 'api_parse_bad-request')],
    ['a 403', refused(403, 'auth_act_as_forbidden')],
    ['a 500', refused(500, 'server_handle_internal')],
    ['a network failure', networkFailure],
  ])('is false for %s', async (_name, respond) => {
    fetchMock.mockImplementation(respond);
    const queryClient = new QueryClient();

    const { result } = render(true, queryClient);

    await settled(queryClient);
    expect(result.current).toBe(false);
  });

  it('asks nothing for anyone but a superadmin', () => {
    const { result } = render(false);
    expect(result.current).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks nothing in an act-as tab', () => {
    sessionStorage.setItem(
      'backendaiwebui.actAs',
      JSON.stringify({ userId: 'u', email: 'u@lablup.com', name: 'U' }),
    );
    const { result } = render();
    expect(result.current).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['reads the header', readsHeader, true],
    ['ignores it', answer(200, { data: {} }), false],
  ])(
    'asks once when the server %s, also after the screen is opened again',
    async (_name, respond, isSupported) => {
      fetchMock.mockImplementation(respond);
      const queryClient = new QueryClient();
      const first = render(true, queryClient);
      await settled(queryClient);
      first.unmount();

      const second = render(true, queryClient);

      await waitFor(() => expect(second.result.current).toBe(isSupported));
      expect(queryClient.isFetching()).toBe(0);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    ['a network failure', networkFailure],
    ['a 5xx', refused(503, 'server_handle_unavailable')],
  ])(
    'asks once more the next time the screen opens after %s',
    async (_name, failure) => {
      fetchMock.mockImplementationOnce(failure).mockImplementation(readsHeader);
      const queryClient = new QueryClient();
      const first = render(true, queryClient);
      await settled(queryClient);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      first.unmount();

      const second = render(true, queryClient);

      await waitFor(() => expect(second.result.current).toBe(true));
      expect(fetchMock).toHaveBeenCalledTimes(2);
    },
  );
});
