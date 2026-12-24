// e2e/project/chat/mocking/chat-mock-data.ts
// Shared mock helpers and data for chat E2E tests.
import {
  setupGraphQLMocks,
  type GraphQLMockMap,
} from '../../../mocks/session/graphql-interceptor';
import { loginAsAdmin } from '../../../utils/test-util';
import {
  type APIRequestContext,
  type Page,
  type Route,
} from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// Mock constants
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_ENDPOINT_UUID = 'chat-ep-aaaa-bbbb-cccc-000000000001';
export const MOCK_ENDPOINT_UUID_B = MOCK_ENDPOINT_UUID + '-b';
export const MOCK_ENDPOINT_URL = 'https://mock-chat-endpoint.backend.ai';
export const MOCK_ENDPOINT_URL_B = 'https://mock-chat-endpoint-b.backend.ai';
export const MOCK_MODEL_ID = 'gpt-mock-model';
export const MOCK_MODEL_ID_B = 'gpt-mock-model-b';

// ─────────────────────────────────────────────────────────────────────────────
// Relay global-id helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Mirrors `toGlobalId` from `backend.ai-ui` (`btoa(\`${type}:${id}\`)`), but
 * implemented locally with `Buffer` since this file runs in the Playwright
 * Node context, not the browser. The Strawberry `deployment(id:)` field and
 * `myDeployments` connection nodes address deployments by this global id; the
 * app reads the local UUID from each node's `entityId`.
 */
function toGlobalId(type: string, id: string): string {
  return Buffer.from(`${type}:${id}`).toString('base64');
}

/** The local UUID a global id encodes, served as the node's `entityId`. */
function entityIdOf(globalId: string): string {
  const decoded = Buffer.from(globalId, 'base64').toString();
  return decoded.slice(decoded.indexOf(':') + 1);
}

const MOCK_DEPLOYMENT_GLOBAL_ID = toGlobalId(
  'ModelDeployment',
  MOCK_ENDPOINT_UUID,
);
const MOCK_DEPLOYMENT_GLOBAL_ID_B = toGlobalId(
  'ModelDeployment',
  MOCK_ENDPOINT_UUID_B,
);

// ─────────────────────────────────────────────────────────────────────────────
// GraphQL mock response factories
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a single mock deployment for ChatPageQuery (`myDeployments`).
 * Shape matches the wire-format GraphQL response (not Relay TypeScript types).
 */
export function chatPageQueryMockResponse() {
  return {
    myDeployments: {
      edges: [
        {
          node: { id: MOCK_DEPLOYMENT_GLOBAL_ID, entityId: MOCK_ENDPOINT_UUID },
        },
      ],
    },
  };
}

/**
 * Returns two mock deployments for ChatPageQuery's `myDeployments` shape.
 * Currently unused by the setup helpers below (they only need one default
 * deployment), kept for parity with `deploymentSelectQueryTwoEndpointsMockResponse`.
 */
export function chatPageQueryTwoEndpointsMockResponse() {
  return {
    myDeployments: {
      edges: [
        {
          node: { id: MOCK_DEPLOYMENT_GLOBAL_ID, entityId: MOCK_ENDPOINT_UUID },
        },
        {
          node: {
            id: MOCK_DEPLOYMENT_GLOBAL_ID_B,
            entityId: MOCK_ENDPOINT_UUID_B,
          },
        },
      ],
    },
  };
}

/**
 * Returns the deployment list for MyDeploymentSelectQuery (single deployment).
 * Includes all fields required by MyDeploymentSelectQuery: count, metadata.name,
 * networkAccess.endpointUrl.
 */
export function deploymentSelectQueryMockResponse() {
  return {
    myDeployments: {
      count: 1,
      edges: [
        {
          node: {
            id: MOCK_DEPLOYMENT_GLOBAL_ID,
            entityId: MOCK_ENDPOINT_UUID,
            metadata: { name: 'mock-endpoint' },
            networkAccess: { endpointUrl: MOCK_ENDPOINT_URL },
          },
        },
      ],
    },
  };
}

/**
 * Returns two deployments for MyDeploymentSelectQuery (two-endpoint multi-pane tests).
 */
export function deploymentSelectQueryTwoEndpointsMockResponse() {
  return {
    myDeployments: {
      count: 2,
      edges: [
        {
          node: {
            id: MOCK_DEPLOYMENT_GLOBAL_ID,
            entityId: MOCK_ENDPOINT_UUID,
            metadata: { name: 'mock-endpoint' },
            networkAccess: { endpointUrl: MOCK_ENDPOINT_URL },
          },
        },
        {
          node: {
            id: MOCK_DEPLOYMENT_GLOBAL_ID_B,
            entityId: MOCK_ENDPOINT_UUID_B,
            metadata: { name: 'mock-endpoint-b' },
            networkAccess: { endpointUrl: MOCK_ENDPOINT_URL_B },
          },
        },
      ],
    },
  };
}

/**
 * Returns deployment detail for ChatCardQuery.
 *
 * IMPORTANT: ChatCardQuery uses `@catch` in Relay, but that is a client-side
 * transformation. The wire-format GraphQL response still returns the
 * ModelDeployment object directly (not wrapped in { ok, value }). Relay's
 * normalizer applies the Result wrapping after receiving the response.
 *
 * `deploymentId` here is the value ChatCardQuery actually sends on the wire —
 * the Relay *global* id (`toGlobalId('ModelDeployment', localId)`), not the
 * raw local UUID.
 */
export function chatCardQueryMockResponse(deploymentId: string) {
  const isB = deploymentId === MOCK_DEPLOYMENT_GLOBAL_ID_B;
  return {
    deployment: {
      id: deploymentId,
      entityId: entityIdOf(deploymentId),
      networkAccess: {
        endpointUrl: isB ? MOCK_ENDPOINT_URL_B : MOCK_ENDPOINT_URL,
      },
      // `replicaState.desiredReplicaCount` is selected by ChatCardQuery
      // (FR-3332 migration off the legacy `replicas` scalar). It must be
      // present in the mock — the query wraps `deployment` in Relay `@catch`,
      // so a missing field makes the catch result not-ok, nulls the
      // deployment, and leaves the chat input disabled (no base URL → no
      // /v1/models fetch).
      replicaState: { desiredReplicaCount: 1 },
      // A public deployment: no access tokens, so the chat sends no key.
      accessTokens: { edges: [] },
      metadata: { name: isB ? 'mock-endpoint-b' : 'mock-endpoint' },
    },
  };
}

/**
 * Returns a deployment detail with a null URL to test invalid base URL handling.
 */
export function chatCardQueryNullUrlMockResponse(deploymentId: string) {
  return {
    deployment: {
      id: deploymentId,
      entityId: entityIdOf(deploymentId),
      networkAccess: { endpointUrl: null },
      // See chatCardQueryMockResponse: `replicaState` must be present for the
      // Relay `@catch` on `deployment` to resolve to a value (here we are
      // deliberately exercising the null-URL path, not a missing deployment).
      replicaState: { desiredReplicaCount: 1 },
      accessTokens: { edges: [] },
      metadata: { name: 'mock-endpoint-no-url' },
    },
  };
}

/**
 * Returns deployment detail for DeploymentSelectValueQuery.
 * Variable name is `deploymentId` — matches the query's variable declaration,
 * and is the Relay global id (see chatCardQueryMockResponse).
 */
export function deploymentSelectValueQueryMockResponse(deploymentId: string) {
  const isB = deploymentId === MOCK_DEPLOYMENT_GLOBAL_ID_B;
  return {
    deployment: {
      id: deploymentId,
      entityId: entityIdOf(deploymentId),
      metadata: {
        name: isB ? 'mock-endpoint-b' : 'mock-endpoint',
        // Not exercised by these tests (only read for the cross-project
        // "go to detail page" confirm flow); a fixed dummy UUID is enough to
        // satisfy the non-null field.
        projectId: '00000000-0000-0000-0000-000000000000',
      },
      networkAccess: {
        endpointUrl: isB ? MOCK_ENDPOINT_URL_B : MOCK_ENDPOINT_URL,
      },
    },
  };
}

/**
 * Returns an empty access-token list for DeploymentTokenSelectQuery.
 *
 * IMPORTANT: This query is NOT part of the chat "happy path" — it is only
 * triggered by `CustomModelForm`/`DeploymentTokenSelect`, which mount once a
 * `/v1/models` fetch settles with no models (e.g. a 401). If this operation
 * is left unmocked, the request falls through to the real backend, which
 * rejects the mock deployment id's fake local UUID with a "badly formed
 * hexadecimal UUID string" GraphQL field error. Because `deployment(id: X)`
 * is the same field+args (same Relay storageKey) that ChatCardQuery and
 * DeploymentSelectValueQuery also read on `client:root`, that real error
 * poisons the shared record and makes ChatCardQuery's `@catch` resolve to
 * not-ok — leaving the chat composer permanently disabled. Mocking this
 * operation prevents the real backend from ever seeing the fake deployment id.
 *
 * `id` MUST be included even though the component only reads `accessTokens`:
 * Relay's compiler auto-appends `id` to every selection on a `Node`-like type
 * (see the generated query text), and Relay's normalizer uses that `id` value
 * to resolve the record's dataID. Omitting it makes Relay fall back to a
 * client-generated dataID for this response, which — because `deployment(id:
 * X)` is the exact same field+args (storageKey) as ChatCardQuery and
 * DeploymentSelectValueQuery on `client:root` — overwrites the shared root
 * link with an orphan record that only has `accessTokens`, wiping out
 * `id`/`networkAccess`/`replicaState` for every other reader of that same
 * root field (including ChatCardQuery's `@catch`).
 */
export function deploymentTokenSelectQueryMockResponse(deploymentId: string) {
  const { metadata } =
    deploymentSelectValueQueryMockResponse(deploymentId).deployment;
  return {
    deployment: {
      id: deploymentId,
      entityId: entityIdOf(deploymentId),
      // The query selects `metadata { projectId }`; a missing `metadata`
      // nulls it on the shared record and crashes the deployment select.
      metadata,
      accessTokens: { edges: [] },
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// REST API mock response factories
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a models API response with a single model.
 */
export function modelsApiMockResponse(modelId: string) {
  return { data: [{ id: modelId, object: 'model' }] };
}

/**
 * Builds an OpenAI-compatible SSE response matching the real model service format.
 */
export function makeSseResponse(content: string): string {
  const id = 'chatcmpl-mock-' + Math.random().toString(36).slice(2, 10);
  const created = Math.floor(Date.now() / 1000);

  // Chunk 1: role announcement
  const chunk1 = JSON.stringify({
    id,
    object: 'chat.completion.chunk',
    created,
    model: 'test',
    choices: [
      {
        index: 0,
        delta: { role: 'assistant', content: '' },
        logprobs: null,
        finish_reason: null,
      },
    ],
  });

  // Chunk 2: content
  const chunk2 = JSON.stringify({
    id,
    object: 'chat.completion.chunk',
    created,
    model: 'test',
    choices: [
      {
        index: 0,
        delta: { content },
        logprobs: null,
        finish_reason: null,
      },
    ],
  });

  // Chunk 3: finish
  const chunk3 = JSON.stringify({
    id,
    object: 'chat.completion.chunk',
    created,
    model: 'test',
    choices: [
      {
        index: 0,
        delta: {},
        logprobs: null,
        finish_reason: 'stop',
      },
    ],
  });

  return `data: ${chunk1}\n\ndata: ${chunk2}\n\ndata: ${chunk3}\n\ndata: [DONE]\n\n`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Page setup helper
// ─────────────────────────────────────────────────────────────────────────────

type RouteHandler = (route: Route) => Promise<void>;

export type ChatPageOptions = {
  /** Offer both mock deployments; each answers with its own model and reply. */
  twoEndpoints?: boolean;
  /** GraphQL handlers that replace the defaults by operation name. */
  graphql?: GraphQLMockMap;
  /** Replaces the `/v1/models` mock. */
  models?: RouteHandler;
  /** Replaces the `/v1/chat/completions` mock. */
  completions?: RouteHandler;
};

/**
 * Clears the chat history on every page load, installs the GraphQL, models
 * and completions mocks, then signs in as admin straight into `/chat`.
 */
export async function setupChatPage(
  page: Page,
  request: APIRequestContext,
  options: ChatPageOptions = {},
): Promise<void> {
  await page.addInitScript(() => {
    localStorage.removeItem('backendaiwebui.cache.chat_history');
  });

  await setupGraphQLMocks(page, {
    ChatPageQuery: () => chatPageQueryMockResponse(),
    ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
    MyDeploymentSelectQuery: () =>
      options.twoEndpoints
        ? deploymentSelectQueryTwoEndpointsMockResponse()
        : deploymentSelectQueryMockResponse(),
    DeploymentSelectValueQuery: (vars) =>
      deploymentSelectValueQueryMockResponse(vars.deploymentId),
    DeploymentTokenSelectQuery: (vars) =>
      deploymentTokenSelectQueryMockResponse(vars.deploymentId),
    ...options.graphql,
  });

  await page.route(
    '**/v1/models',
    options.models ??
      (async (route) => {
        const isEndpointB = route
          .request()
          .url()
          .includes('mock-chat-endpoint-b');
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(
            modelsApiMockResponse(
              isEndpointB ? MOCK_MODEL_ID_B : MOCK_MODEL_ID,
            ),
          ),
        });
      }),
  );

  await page.route(
    '**/v1/chat/completions',
    options.completions ??
      (async (route) => {
        let content = 'Hello from mock!';
        if (options.twoEndpoints) {
          const body = JSON.parse(route.request().postData() || '{}');
          // streamText sends `model`; DefaultChatTransport sends `modelId`.
          const model: string = body.model || body.modelId || '';
          content = model.includes(MOCK_MODEL_ID_B)
            ? 'Response from endpoint B'
            : 'Response from endpoint A';
        }
        await route.fulfill({
          status: 200,
          contentType: 'text/event-stream',
          body: makeSseResponse(content),
        });
      }),
  );

  await loginAsAdmin(page, request, { path: 'chat' });
}

/** `setupChatPage` with both mock deployments offered. */
export async function setupChatPageWithTwoEndpoints(
  page: Page,
  request: APIRequestContext,
): Promise<void> {
  await setupChatPage(page, request, { twoEndpoints: true });
}
