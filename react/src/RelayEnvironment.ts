/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { transformQueryWithClientDirectives } from './helper/graphqlClientDirectives';
import type { BackendAIClient } from './hooks';
import type { GraphQLFormattedError } from 'graphql';
import type { Client as SSEClient } from 'graphql-sse';
import {
  Environment,
  Network,
  RecordSource,
  Store,
  FetchFunction,
  RelayFeatureFlags,
  RequestParameters,
  SubscribeFunction,
  Variables,
  Observable,
  GraphQLSingularResponse,
} from 'relay-runtime';

RelayFeatureFlags.ENABLE_RELAY_RESOLVERS = true;

/**
 * Check if the manager version is not compatible with the given version(s).
 * Used for client-side GraphQL directive handling.
 */
const isNotCompatibleWith = (
  client: BackendAIClient | null | undefined,
  version: string | string[],
): boolean => {
  if (!client?.isManagerVersionCompatibleWith) return false;
  if (Array.isArray(version)) {
    return version.some((v) => !client.isManagerVersionCompatibleWith(v));
  }
  return !client.isManagerVersionCompatibleWith(version);
};

const isNotCompatibleWithVersion = (version: string | string[]): boolean =>
  isNotCompatibleWith(globalThis.backendaiclient, version);

const waitForBAIClient = async () => {
  //@ts-ignore
  if (globalThis.backendaiclient === undefined) {
    // If globalThis.backendaiclient is not defined, wait for the backend-ai-connected event.
    await new Promise((resolve) => {
      const onBackendAIConnected = () => {
        // When the backend-ai-connected event occurs, remove the event listener and execute the function.
        document.removeEventListener(
          'backend-ai-connected',
          onBackendAIConnected,
        );
        resolve(undefined);
      };
      document.addEventListener('backend-ai-connected', onBackendAIConnected);
    });
  }
  // @ts-ignore
  return globalThis.backendaiclient;
};
const getSubscriptionEndpoint = async (): Promise<string> => {
  const baliClient = await waitForBAIClient();
  let api_endpoint = baliClient?._config.endpoint;
  if (api_endpoint) {
    api_endpoint = api_endpoint.replace(/^"+|"+$/g, ''); // Remove leading and trailing quotes
    api_endpoint += '/func/admin/gql';
  }
  return api_endpoint || '';
};

/**
 * The fetch behind every Relay operation: strip version-gated fields, sign
 * the request the way the rest of the client does, and hand Relay the whole
 * body (`errors` included). The app environment resolves the global client
 * once it connects; signing in resolves the client it is about to connect.
 */
export function createFetchFn(
  getClient: () => Promise<BackendAIClient | null | undefined>,
): FetchFunction {
  return async (request, variables) => {
    const client = await getClient();
    if (!client) return {};

    const transformedQuery = await transformQueryWithClientDirectives(
      request.text || '',
      variables,
      (version) => isNotCompatibleWith(client, version),
    );
    const reqInfo = client.newSignedRequest('POST', '/admin/gql', {
      query: transformedQuery,
      variables,
    });

    const result =
      (await client
        ._wrapWithPromise(reqInfo)
        .then((res: any) => {
          // A gateway reports an upstream HTTP failure as a 200 with all-null root
          // fields; throw it so the `.catch` below handles it like a direct one.
          const upstream = res?.errors?.find(
            (e: any) => e?.extensions?.response?.status >= 400,
          )?.extensions?.response;
          if (
            upstream &&
            !Object.values(res.data ?? {}).some((v) => v != null)
          ) {
            const detail = upstream.body?.msg ?? res.errors[0]?.message;
            throw {
              isError: true,
              ...upstream.body,
              statusCode: upstream.status,
              statusText: upstream.statusText,
              message: detail,
              description: detail,
            };
          }
          return res;
        })
        .catch((err: any) => {
          if (err.isError && err.statusCode === 401) {
            // The manager's IP-block 401 has no distinct error code, only this msg.
            const isIpBlocked = /is not allowed IP address/.test(
              err.description,
            );
            throw Object.assign(new Error('GraphQL Authorization Error'), {
              name: 'AuthorizationError',
              description: isIpBlocked ? err.description : undefined,
              cause: err,
            });
          }
          throw err;
        })) || {};

    if (result.errors) {
      // Relay >= 18.1 drops `message` from @catch errors; keep the original text.
      result.errors.forEach((error: GraphQLFormattedError) => {
        if (error.extensions && error.message) {
          error.extensions.rawErrorMessage = error.message;
        }
      });
    }
    return result;
  };
}

// Clients whose results are in the current app environment's store.
const servedClients = new Set<BackendAIClient>();

const fetchFn = createFetchFn(async () => {
  const client: BackendAIClient | null | undefined = await waitForBAIClient();
  if (client) servedClients.add(client);
  return client;
});

// Created on the first subscription; the login page never needs it.
let subscriptionsClient: Promise<SSEClient> | undefined;
const getSubscriptionsClient = () =>
  (subscriptionsClient ??= import('graphql-sse')
    .then(({ createClient }) =>
      createClient({
        url: getSubscriptionEndpoint,
        headers: () => {
          const sessionId: string | undefined =
            // @ts-ignore
            globalThis.backendaiclient?._loginSessionId;
          const headers: Record<string, string> = {};
          if (sessionId) {
            headers['X-BackendAI-SessionID'] = sessionId;
          }
          return headers;
        },
        retryAttempts: 3,
        retry: async () => {
          // Wait and retry on connection failure
          await new Promise((resolve) => setTimeout(resolve, 1000));
        },
      }),
    )
    .catch((error: unknown) => {
      subscriptionsClient = undefined;
      throw error;
    }));

function fetchForSubscribe(
  operation: RequestParameters,
  variables: Variables,
): Observable<GraphQLSingularResponse> {
  return Observable.create((sink) => {
    if (!operation.text) {
      return sink.error(new Error('Operation text cannot be empty'));
    }
    let isDisposed = false;
    let unsubscribe: (() => void) | undefined;
    Promise.all([
      transformQueryWithClientDirectives(
        operation.text,
        variables,
        isNotCompatibleWithVersion,
      ),
      getSubscriptionsClient(),
    ]).then(
      ([transformedOperation, client]) => {
        if (isDisposed) return;
        unsubscribe = client.subscribe(
          {
            operationName: operation.name,
            query: transformedOperation,
            variables,
          },
          sink as Parameters<SSEClient['subscribe']>[1],
        );
      },
      (error: unknown) => {
        if (!isDisposed) sink.error(error as Error);
      },
    );
    return () => {
      isDisposed = true;
      unsubscribe?.();
    };
  });
}

const RELEASED_QUERY_LIMIT = 200;
const QUERY_RESULT_MAX_AGE_MS = 5 * 60 * 1000;

export function createRelayEnvironment(
  fetch: FetchFunction = fetchFn,
  subscribe: SubscribeFunction | null = fetchForSubscribe,
) {
  return new Environment({
    network: Network.create(fetch, subscribe ?? undefined),
    // Results kept after their component unmounts: how many, how long (ADR 0063).
    store: new Store(new RecordSource(), {
      gcReleaseBufferSize: RELEASED_QUERY_LIMIT,
      queryCacheExpirationTime: QUERY_RESULT_MAX_AGE_MS,
    }),
    // fetchFn strips version-gated fields (@since etc.); store them as null, not
    // missing, so availability checks can serve the cache instead of refetching.
    treatMissingFieldsAsNull: true,
  });
}

/** Read it when you use it: a second sign-in in the same page replaces it. */
export let RelayEnvironment = createRelayEnvironment();

const environmentListeners = new Set<() => void>();
export const subscribeRelayEnvironment = (listener: () => void) => {
  environmentListeners.add(listener);
  return () => {
    environmentListeners.delete(listener);
  };
};

// Each sign-in makes a new client. A store that another client filled must not
// serve this one, even when that client's sign-in failed half way.
document.addEventListener('backend-ai-connected', () => {
  const hasOtherClient = [...servedClients].some(
    (client) => client !== globalThis.backendaiclient,
  );
  if (!hasOtherClient) return;
  servedClients.clear();
  RelayEnvironment = createRelayEnvironment();
  environmentListeners.forEach((listener) => listener());
});
