/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BackendAIClient } from './types/backendAIClient';
import type { GraphQLFormattedError } from 'graphql';
import {
  Environment,
  Network,
  RecordSource,
  Store,
  FetchFunction,
  RelayFeatureFlags,
} from 'relay-runtime';
import type { GetDataID } from 'relay-runtime/lib/store/RelayResponseNormalizer';

RelayFeatureFlags.ENABLE_RELAY_RESOLVERS = true;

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

/**
 * The fetch behind every Relay operation: `POST /api/admin/gql` with the
 * login session cookie, handing Relay the whole body (`errors` included). The
 * app environment resolves the global client once it connects; signing in
 * resolves the client it is about to connect.
 */
export function createFetchFn(
  getClient: () => Promise<BackendAIClient | null | undefined>,
): FetchFunction {
  return async (request, variables) => {
    const client = await getClient();
    if (!client) return {};

    const reqInfo = client.newSignedRequest('POST', '/admin/gql', {
      query: request.text || '',
      variables,
    });

    const result =
      (await client._wrapWithPromise(reqInfo).catch((err: any) => {
        if (err.isError && err.statusCode === 401) {
          // The manager's IP-block 401 has no distinct error code, only this msg.
          const isIpBlocked = /is not allowed IP address/.test(err.description);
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
      // `extensions.code` (`{domain}_{operation}_{detail}`) passes through as is.
      result.errors.forEach((error: GraphQLFormattedError) => {
        if (error.extensions && error.message) {
          error.extensions.rawErrorMessage = error.message;
        }
      });
    }
    return result;
  };
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * A `Node` id is a global id and keys the record as is. A type outside `Node`
 * whose `id` is a bare UUID (`ResourcePresetAvailability`, `AuditLog`, ...) is
 * keyed `<typename>:<uuid>`, so two types sharing a UUID stay two records.
 */
export const getDataID: GetDataID = (fieldValue, typeName) => {
  const id = fieldValue.id;
  return typeof id === 'string' && UUID_PATTERN.test(id)
    ? `${typeName}:${id}`
    : id;
};

const fetchFn = createFetchFn(waitForBAIClient);

export function createRelayEnvironment(fetch: FetchFunction = fetchFn) {
  return new Environment({
    network: Network.create(fetch),
    store: new Store(new RecordSource(), {
      // FR-3430: retains step queries released during FairShare step navigation (default 10)
      gcReleaseBufferSize: 20,
    }),
    getDataID,
  });
}

export const RelayEnvironment = createRelayEnvironment();
