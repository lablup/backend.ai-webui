// e2e/project/chat/mocking/chat-mock-data.ts
// Shared mock helpers and data for chat E2E tests.
import { setupGraphQLMocks } from '../../../mocks/session/graphql-interceptor';
import { loginAsAdmin, navigateTo } from '../../../utils/test-util';
import { type APIRequestContext, type Page } from '@playwright/test';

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
 * Node context, not the browser.
 */
function toGlobalId(type: string, id: string): string {
  return Buffer.from(`${type}:${id}`).toString('base64');
}

const MOCK_DEPLOYMENT_GLOBAL_ID = toGlobalId('Deployment', MOCK_ENDPOINT_UUID);
const MOCK_DEPLOYMENT_GLOBAL_ID_B = toGlobalId(
  'Deployment',
  MOCK_ENDPOINT_UUID_B,
);

// ─────────────────────────────────────────────────────────────────────────────
// GraphQL mock response factories
// ─────────────────────────────────────────────────────────────────────────────

const mockDeploymentNode = (isB: boolean) => ({
  id: isB ? MOCK_DEPLOYMENT_GLOBAL_ID_B : MOCK_DEPLOYMENT_GLOBAL_ID,
  entityId: isB ? MOCK_ENDPOINT_UUID_B : MOCK_ENDPOINT_UUID,
  name: isB ? 'mock-endpoint-b' : 'mock-endpoint',
});

/**
 * Returns a single mock deployment for ChatPageQuery (`myDeployments`).
 * Shape matches the wire-format GraphQL response (not Relay TypeScript types).
 */
export function chatPageQueryMockResponse() {
  const { id, entityId } = mockDeploymentNode(false);
  return { myDeployments: { items: [{ id, entityId }] } };
}

/**
 * Returns two mock deployments for ChatPageQuery's `myDeployments` shape.
 * Currently unused by the setup helpers below (they only need one default
 * deployment), kept for parity with `deploymentSelectQueryTwoEndpointsMockResponse`.
 */
export function chatPageQueryTwoEndpointsMockResponse() {
  return {
    myDeployments: {
      items: [false, true].map((isB) => {
        const { id, entityId } = mockDeploymentNode(isB);
        return { id, entityId };
      }),
    },
  };
}

/**
 * Returns the deployment list for MyDeploymentSelectQuery (single deployment).
 */
export function deploymentSelectQueryMockResponse() {
  return {
    myDeployments: { totalCount: 1, items: [mockDeploymentNode(false)] },
  };
}

/**
 * Returns two deployments for MyDeploymentSelectQuery (two-endpoint multi-pane tests).
 */
export function deploymentSelectQueryTwoEndpointsMockResponse() {
  return {
    myDeployments: {
      totalCount: 2,
      items: [mockDeploymentNode(false), mockDeploymentNode(true)],
    },
  };
}

/**
 * Returns deployment detail for ChatCardQuery.
 *
 * `deploymentId` is the raw deployment UUID ChatCardQuery sends as its
 * `$deploymentId` variable. The query wraps `deployment` in Relay `@catch`,
 * so a missing field makes the catch result not-ok, nulls the deployment and
 * leaves the chat input disabled (no base URL, no /v1/models fetch).
 */
export function chatCardQueryMockResponse(deploymentId: string) {
  const isB = deploymentId === MOCK_ENDPOINT_UUID_B;
  return {
    deployment: {
      ...mockDeploymentNode(isB),
      url: isB ? MOCK_ENDPOINT_URL_B : MOCK_ENDPOINT_URL,
      replicaCount: 1,
      desiredReplicaCount: 1,
      ingressFrontends: { items: [] },
    },
  };
}

/**
 * Returns a deployment detail with a null URL to test invalid base URL handling.
 */
export function chatCardQueryNullUrlMockResponse(_deploymentId: string) {
  return {
    deployment: {
      id: MOCK_DEPLOYMENT_GLOBAL_ID,
      entityId: MOCK_ENDPOINT_UUID,
      name: 'mock-endpoint-no-url',
      url: null,
      replicaCount: 1,
      desiredReplicaCount: 1,
      ingressFrontends: { items: [] },
    },
  };
}

/**
 * Returns deployment detail for DeploymentSelectValueQuery. The variable is
 * the raw deployment UUID.
 */
export function deploymentSelectValueQueryMockResponse(deploymentId: string) {
  const isB = deploymentId === MOCK_ENDPOINT_UUID_B;
  const { id, name } = mockDeploymentNode(isB);
  return {
    deployment: {
      id,
      name,
      // Not exercised by these tests (only read for the cross-project
      // "go to detail page" confirm flow); a fixed dummy UUID is enough to
      // satisfy the non-null field.
      projectId: '00000000-0000-0000-0000-000000000000',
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

/**
 * Full chat page setup:
 * 1. Login as admin.
 * 2. Clear chat history from localStorage.
 * 3. Install GraphQL mocks (must be before navigation).
 * 4. Install models API mock.
 * 5. Install chat completions mock.
 * 6. Navigate to /chat.
 */
export async function setupChatPage(
  page: Page,
  request: APIRequestContext,
): Promise<void> {
  await loginAsAdmin(page, request);

  // Clear chat history so each test starts from a blank state.
  // loginAsAdmin has already navigated to webuiEndpoint, so localStorage is accessible here.
  await page.evaluate(() => {
    localStorage.removeItem('backendaiwebui.cache.chat_history');
  });

  // GraphQL mocks — variable names must match the wire-format query variables
  await setupGraphQLMocks(page, {
    ChatPageQuery: () => chatPageQueryMockResponse(),
    ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
    MyDeploymentSelectQuery: () => deploymentSelectQueryMockResponse(),
    DeploymentSelectValueQuery: (vars) =>
      deploymentSelectValueQueryMockResponse(vars.deploymentId),
  });

  // Models API mock
  await page.route('**/v1/models', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(modelsApiMockResponse(MOCK_MODEL_ID)),
    });
  });

  // Chat completions mock — standard successful streaming response
  await page.route('**/v1/chat/completions', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body: makeSseResponse('Hello from mock!'),
    });
  });

  // Navigate to chat page
  await navigateTo(page, 'chat');
}

/**
 * Setup variant for two-endpoint multi-pane tests.
 * MyDeploymentSelectQuery returns both deployments; completions requests are
 * differentiated by URL (alpha vs beta prefix).
 */
export async function setupChatPageWithTwoEndpoints(
  page: Page,
  request: APIRequestContext,
): Promise<void> {
  await loginAsAdmin(page, request);

  await page.evaluate(() => {
    localStorage.removeItem('backendaiwebui.cache.chat_history');
  });

  await setupGraphQLMocks(page, {
    ChatPageQuery: () => chatPageQueryMockResponse(),
    ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
    MyDeploymentSelectQuery: () =>
      deploymentSelectQueryTwoEndpointsMockResponse(),
    DeploymentSelectValueQuery: (vars) =>
      deploymentSelectValueQueryMockResponse(vars.deploymentId),
  });

  // Models API mock — both endpoints respond with their respective model IDs
  // Differentiate by URL path/host since models endpoint is a GET request
  await page.route('**/v1/models', async (route) => {
    const url = route.request().url();
    const isEndpointB = url.includes('mock-chat-endpoint-b');
    const modelId = isEndpointB ? MOCK_MODEL_ID_B : MOCK_MODEL_ID;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(modelsApiMockResponse(modelId)),
    });
  });

  // Completions mock — differentiate by model ID in request body
  await page.route('**/v1/chat/completions', async (route) => {
    const postData = route.request().postData();
    const body = postData ? JSON.parse(postData) : {};
    // streamText sends `model` field; DefaultChatTransport sends `modelId`
    const model = body.model || body.modelId || '';
    const content = model.includes(MOCK_MODEL_ID_B)
      ? 'Response from endpoint B'
      : 'Response from endpoint A';
    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      body: makeSseResponse(content),
    });
  });

  await navigateTo(page, 'chat');
}
