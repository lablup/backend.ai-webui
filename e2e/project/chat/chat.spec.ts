// spec: e2e/.agent-output/test-plan-chat.md
// Sections: 1 (Basic Chat Flow), 2 (Chat History), 3 (Error Handling),
//           4 (Multi-Pane Setup), 7 (Chat Parameters)
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import {
  setupChatPage,
  setupChatPageWithTwoEndpoints,
  chatPageQueryMockResponse,
  chatCardQueryMockResponse,
  chatCardQueryNullUrlMockResponse,
  deploymentSelectQueryMockResponse,
  deploymentSelectValueQueryMockResponse,
  deploymentTokenSelectQueryMockResponse,
  makeSseResponse,
  scopedDeploymentSelectQueryMockResponse,
  modelsApiMockResponse,
  MOCK_MODEL_ID,
} from './mocking/chat-mock-data';
import { test, expect, type Page } from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// 1. Basic Chat Flow (Single Pane)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Basic Chat Flow', { tag: ['@chat', '@functional'] }, () => {
  test.beforeEach(async ({ page }) => {
    // Use addInitScript so localStorage is cleared before the page loads.
    // page.evaluate on about:blank would throw a SecurityError.
    await page.addInitScript(() => {
      localStorage.removeItem('backendaiwebui.cache.chat_history');
    });
  });

  test('User can see the chat page with endpoint and model selectors', async ({
    page,
    request,
  }) => {
    // Setup: login, install mocks, navigate to /chat
    await setupChatPage(page, request);

    // Verify the endpoint selector is visible in the chat card header
    await expect(page.getByText('mock-endpoint').first()).toBeVisible({
      timeout: 10000,
    });

    // Verify the model selector is visible
    await expect(page.getByText(MOCK_MODEL_ID).first()).toBeVisible({
      timeout: 10000,
    });

    // Verify the composer input (accessible name "Type your message here...") is visible
    await expect(page.getByLabel('Type your message here...')).toBeVisible({
      timeout: 10000,
    });

    // Verify the model gpt-mock-model is offered as an option (loaded from
    // mock) — open the selector and assert the option itself, so an
    // options-loading regression cannot pass on the trigger's label alone.
    await page.getByText(MOCK_MODEL_ID).first().click();
    await expect(
      page.getByRole('option', { name: MOCK_MODEL_ID, exact: true }),
    ).toBeVisible({ timeout: 10000 });
    await page.keyboard.press('Escape');
  });

  test('User can send a message and receive a streaming response', async ({
    page,
    request,
  }) => {
    // Setup: login, install mocks, navigate to /chat
    await setupChatPage(page, request);

    // Wait for the chat input to be ready
    const chatInput = page.getByLabel('Type your message here...');
    await expect(chatInput).toBeVisible({ timeout: 10000 });

    // Type and send the message
    await chatInput.click();
    await chatInput.fill('What is Backend.AI?');
    await chatInput.press('Enter');

    // Verify the user message appears in the message thread
    await expect(
      page.getByTestId('chat-message-list').getByText('What is Backend.AI?'),
    ).toBeVisible({
      timeout: 10000,
    });

    // Wait for the assistant reply to appear
    await expect(page.getByText('Hello from mock!').first()).toBeVisible({
      timeout: 15000,
    });

    // Input should be cleared after sending
    await expect(chatInput).toHaveText('');
  });

  test('User can send a follow-up message in the same conversation (multi-turn)', async ({
    page,
    request,
  }) => {
    // Setup: login, install mocks, navigate to /chat
    await setupChatPage(page, request);

    const chatInput = page.getByLabel('Type your message here...');
    await expect(chatInput).toBeVisible({ timeout: 10000 });

    // First turn: type and send "What is Backend.AI?"
    await chatInput.fill('What is Backend.AI?');
    await chatInput.press('Enter');
    await expect(page.getByText('Hello from mock!').first()).toBeVisible({
      timeout: 15000,
    });

    // Override the completions mock for the second response
    await page.unroute('**/v1/chat/completions');
    await page.route('**/v1/chat/completions', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: makeSseResponse('Second response from mock!'),
      });
    });

    // Second turn: type and send "Tell me more."
    await chatInput.fill('Tell me more.');
    await chatInput.press('Enter');

    // Verify the second user message appears after the first exchange
    await expect(page.getByText('Tell me more.').first()).toBeVisible({
      timeout: 10000,
    });

    // Wait for the second assistant reply
    await expect(
      page.getByText('Second response from mock!').first(),
    ).toBeVisible({ timeout: 15000 });

    // Both turns should be visible in the thread
    const messageList = page.getByTestId('chat-message-list');
    await expect(messageList.getByText('What is Backend.AI?')).toBeVisible();
    await expect(messageList.getByText('Hello from mock!')).toBeVisible();
  });

  test('User can stop a streaming response mid-generation', async ({
    page,
    request,
  }) => {
    // Setup with a slow streaming response
    await loginAsAdmin(page, request);
    await page.evaluate(() => {
      localStorage.removeItem('backendaiwebui.cache.chat_history');
    });

    await setupGraphQLMocks(page, {
      ChatPageQuery: () => chatPageQueryMockResponse(),
      ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
      MyDeploymentSelectQuery: () => deploymentSelectQueryMockResponse(),
      DeploymentSelectValueQuery: (vars) =>
        deploymentSelectValueQueryMockResponse(vars.deploymentId),
      DeploymentTokenSelectQuery: (vars) =>
        deploymentTokenSelectQueryMockResponse(vars.deploymentId),
    });

    await page.route('**/v1/models', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(modelsApiMockResponse(MOCK_MODEL_ID)),
      });
    });

    // route.fulfill delivers the whole body at once, so the stream would end
    // before Stop renders. Patch fetch to stream one chunk and stay open until aborted.
    await page.addInitScript(() => {
      const originalFetch = window.fetch;
      window.fetch = (input, init) => {
        const url =
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.href
              : input.url;
        if (!url.includes('/v1/chat/completions')) {
          return originalFetch(input, init);
        }
        const signal = init?.signal;
        const chunk = `data: ${JSON.stringify({ id: 'chatcmpl-slow', object: 'chat.completion.chunk', choices: [{ delta: { content: 'Starting...' }, index: 0, finish_reason: null }] })}\n\n`;
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(chunk));
            const abort = () =>
              controller.error(new DOMException('Aborted', 'AbortError'));
            if (signal?.aborted) {
              abort();
            } else {
              signal?.addEventListener('abort', abort, { once: true });
            }
          },
        });
        return Promise.resolve(
          new Response(body, {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream' },
          }),
        );
      };
    });

    await navigateTo(page, 'chat');

    const chatInput = page.getByLabel('Type your message here...');
    await expect(chatInput).toBeVisible({ timeout: 10000 });

    // Type and send a message to trigger streaming
    await chatInput.fill('Generate a long response.');
    await chatInput.press('Enter');

    // Verify the user message appears
    await expect(
      page.getByText('Generate a long response.').first(),
    ).toBeVisible({ timeout: 10000 });

    // The first chunk has rendered while the stream is still open
    await expect(page.getByText('Starting...').first()).toBeVisible({
      timeout: 15000,
    });

    // Wait for streaming state to begin — a stop/cancel button should appear
    // The stop button is typically rendered while the response is streaming
    const stopButton = page
      .getByRole('button', { name: /stop|cancel/i })
      .or(
        page.locator(
          'button[aria-label*="stop" i], button[aria-label*="cancel" i]',
        ),
      );
    await expect(stopButton.first()).toBeVisible({ timeout: 10000 });

    // Click the stop/cancel button
    await stopButton.first().click();

    // The streaming indicator should disappear
    await expect(stopButton.first()).not.toBeVisible({ timeout: 10000 });

    // The input area should become editable again. The Astryx composer input
    // is a contenteditable div, not a form control, so its enabled/disabled
    // state lives in the `contenteditable` attribute rather than anywhere
    // `toBeEnabled` can read.
    await expect(chatInput).toHaveAttribute('contenteditable', 'true', {
      timeout: 10000,
    });

    // No error alert should be visible
    await expect(
      page.locator('[role="alert"][class*="error"]'),
    ).not.toBeVisible();
  });

  test('User can clear the conversation history in a chat pane', async ({
    page,
    request,
  }) => {
    // Setup: login, install mocks, navigate to /chat
    await setupChatPage(page, request);

    const chatInput = page.getByLabel('Type your message here...');
    await expect(chatInput).toBeVisible({ timeout: 10000 });

    // Send a message and wait for the reply
    await chatInput.fill('What is Backend.AI?');
    await chatInput.press('Enter');
    await expect(page.getByText('Hello from mock!').first()).toBeVisible({
      timeout: 15000,
    });

    const messageList = page.getByTestId('chat-message-list');
    await expect(messageList.getByText('What is Backend.AI?')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'What is Backend.AI?' }),
    ).toBeVisible();

    // Click the "More" (three-dot) menu button in the chat card header
    const moreButton = page.getByRole('button', { name: 'more' });
    await moreButton.first().click();

    // Click "Clear Chat" in the dropdown menu (chatui.DeleteChatHistory = "Clear Chat")
    await page
      .getByRole('menuitem', { name: /clear chat/i })
      .first()
      .click();

    // The message thread is empty; the chat keeps the title it took from
    // its first message.
    await expect(messageList).toBeVisible();
    await expect(messageList.getByText('What is Backend.AI?')).toBeHidden({
      timeout: 10000,
    });
    await expect(
      page.getByRole('heading', { name: 'What is Backend.AI?' }),
    ).toBeVisible();
    await expect(page.getByText('Hello from mock!')).not.toBeVisible();

    // Input area is still enabled
    await expect(chatInput).toHaveAttribute('contenteditable', 'true');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Chat History Persistence
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Chat History Persistence',
  { tag: ['@chat', '@functional', '@regression'] },
  () => {
    test.describe.configure({ mode: 'serial' });

    test.beforeEach(async ({ page }) => {
      // Use addInitScript so localStorage is cleared before the page loads.
      // page.evaluate on about:blank would throw a SecurityError.
      await page.addInitScript(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
      });
    });

    test('User can see chat history drawer after sending a message', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });

      // Type "Hello" and press Enter
      await chatInput.fill('Hello');
      await chatInput.press('Enter');

      // Wait for the assistant reply
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Click the History (clock/history icon) button
      const historyButton = page.getByRole('button', { name: 'History' });
      await historyButton.first().click();

      // The history drawer opens
      const drawer = page.getByRole('complementary', { name: 'History' });
      await expect(drawer).toBeVisible({ timeout: 10000 });

      // At least one history entry appears (rendered as table rows in BAITable)
      const historyItems = drawer.getByRole('row');
      await expect(historyItems.first()).toBeVisible({ timeout: 10000 });
    });

    test('Chat history label auto-updates to the first user message after the first assistant reply', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });

      // Type a distinctive message and press Enter
      await chatInput.fill('This is my first message');
      await chatInput.press('Enter');

      // Wait for the assistant reply so the label update is triggered
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Click the History icon button to open drawer
      const historyButton = page.getByRole('button', { name: 'History' });
      await historyButton.first().click();

      // The history drawer opens
      const drawer = page.getByRole('complementary', { name: 'History' });
      await expect(drawer).toBeVisible({ timeout: 10000 });

      // The history entry label should contain "This is my first message"
      await expect(drawer.getByText('This is my first message')).toBeVisible({
        timeout: 10000,
      });
    });

    test('User can navigate to a previous chat session from history', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });
      const messageList = page.getByTestId('chat-message-list');

      // First session: send "First session message" and wait for reply
      await chatInput.fill('First session message');
      await chatInput.press('Enter');
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Click the "New Chat" (plus icon) button to start a new conversation
      const newChatButton = page.getByRole('button', { name: 'New Chat' });
      await newChatButton.first().click();

      // The message thread should be empty in the new session
      await expect(messageList.getByText('First session message')).toBeHidden({
        timeout: 5000,
      });

      // Second session: send "Second session message" and wait for reply
      await chatInput.fill('Second session message');
      await chatInput.press('Enter');
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Open the history drawer
      const historyButton = page.getByRole('button', { name: 'History' });
      await historyButton.first().click();

      const drawer = page.getByRole('complementary', { name: 'History' });
      await expect(drawer).toBeVisible({ timeout: 10000 });

      // Both history entries appear in the drawer
      await expect(drawer.getByText('First session message')).toBeVisible({
        timeout: 10000,
      });
      await expect(drawer.getByText('Second session message')).toBeVisible({
        timeout: 10000,
      });

      // Click on the first history entry
      await drawer.getByText('First session message').click();

      // The first session is open again: titled after, and showing, its message
      await expect(
        page.getByRole('heading', { name: 'First session message' }),
      ).toBeVisible({ timeout: 10000 });
      await expect(
        messageList.getByText('First session message'),
      ).toBeVisible();
      await expect(
        messageList.getByText('Second session message'),
      ).toBeHidden();
      await expect(drawer.getByText('Second session message')).toBeVisible();
    });

    test('User can rename a chat session from the page title', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });

      // Send "Hello" and wait for reply to create a history entry
      await chatInput.fill('Hello');
      await chatInput.press('Enter');
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Click on the edit (pencil) icon next to the chat session title
      // (EditableChatTitle's IconButton, label t('button.Edit') = "Edit")
      const editButton = page.getByRole('button', { name: 'Edit' });
      await editButton.first().click();

      // Clear the existing title and type a new one
      const titleInput = page.getByRole('textbox').first();
      await titleInput.clear();
      await titleInput.fill('My Renamed Session');
      await titleInput.press('Enter');

      // Verify the page title updates to "My Renamed Session"
      await expect(page.getByText('My Renamed Session').first()).toBeVisible({
        timeout: 10000,
      });

      // Open the history drawer and verify the renamed entry
      const historyButton = page.getByRole('button', { name: 'History' });
      await historyButton.first().click();

      const drawer = page.getByRole('complementary', { name: 'History' });
      await expect(drawer).toBeVisible({ timeout: 10000 });
      await expect(drawer.getByText('My Renamed Session')).toBeVisible({
        timeout: 10000,
      });
    });

    test('User can delete a chat session from history drawer', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });

      // First session
      await chatInput.fill('First session');
      await chatInput.press('Enter');
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Start new session
      const newChatButton = page.getByRole('button', { name: 'New Chat' });
      await newChatButton.first().click();

      // Second session
      await chatInput.fill('Second session');
      await chatInput.press('Enter');
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Open history drawer
      const historyButton = page.getByRole('button', { name: 'History' });
      await historyButton.first().click();

      const drawer = page.getByRole('complementary', { name: 'History' });
      await expect(drawer).toBeVisible({ timeout: 10000 });

      // Both entries visible
      await expect(drawer.getByText('First session')).toBeVisible({
        timeout: 10000,
      });
      await expect(drawer.getByText('Second session')).toBeVisible();

      // Click the trash icon on the first session (not the currently active one)
      // History entries are table rows; find by text content
      const firstSessionEntry = drawer
        .getByRole('row')
        .filter({ hasText: 'First session' })
        .first();
      // The trash button is the only button in the row's second cell
      const trashButton = firstSessionEntry.getByRole('button').first();
      await trashButton.click();

      // The deleted entry is removed from the drawer
      await expect(drawer.getByText('First session')).not.toBeVisible({
        timeout: 10000,
      });

      // The active session remains
      await expect(drawer.getByText('Second session')).toBeVisible();
    });

    test('User is redirected to a new chat when deleting the currently active session', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });

      // Send a message to create and save a session
      await chatInput.fill('Hello');
      await chatInput.press('Enter');
      await expect(page.getByText('Hello from mock!').first()).toBeVisible({
        timeout: 15000,
      });

      // Open history drawer
      const historyButton = page.getByRole('button', { name: 'History' });
      await historyButton.first().click();

      const drawer = page.getByRole('complementary', { name: 'History' });
      await expect(drawer).toBeVisible({ timeout: 10000 });

      // Click the trash icon on the only visible history entry (current session)
      // History entries are table rows; the trash button is the only button in each row
      const historyEntry = drawer.getByRole('row').first();
      const trashButton = historyEntry.getByRole('button').first();
      await trashButton.click();

      // The URL navigates to /chat (without an ID segment) — new blank state
      await page.waitForURL(/\/chat$/, { timeout: 10000 });

      // The message thread is empty
      await expect(page.getByText('Hello from mock!')).not.toBeVisible({
        timeout: 5000,
      });
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 3. Error Handling
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Error Handling',
  { tag: ['@chat', '@functional', '@regression'] },
  () => {
    test.beforeEach(async ({ page }) => {
      // Use addInitScript so localStorage is cleared before the page loads.
      // page.evaluate on about:blank would throw a SecurityError.
      await page.addInitScript(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
      });
    });

    test('User sees an error alert when the chat completions API returns an error response', async ({
      page,
      request,
    }) => {
      // Setup base mocks first (without completions)
      await loginAsAdmin(page, request);
      await page.evaluate(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
      });

      await setupGraphQLMocks(page, {
        ChatPageQuery: () => chatPageQueryMockResponse(),
        ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
        MyDeploymentSelectQuery: () => deploymentSelectQueryMockResponse(),
        DeploymentSelectValueQuery: (vars) =>
          deploymentSelectValueQueryMockResponse(vars.deploymentId),
        DeploymentTokenSelectQuery: (vars) =>
          deploymentTokenSelectQueryMockResponse(vars.deploymentId),
      });

      await page.route('**/v1/models', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(modelsApiMockResponse(MOCK_MODEL_ID)),
        });
      });

      // Override completions mock to return HTTP 500
      await page.route('**/v1/chat/completions', async (route) => {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Internal server error from model' }),
        });
      });

      await navigateTo(page, 'chat');

      const chatInput = page.getByLabel('Type your message here...');
      await expect(chatInput).toBeVisible({ timeout: 10000 });

      // Type "Trigger an error" and press Enter
      await chatInput.fill('Trigger an error');
      await chatInput.press('Enter');

      // Astryx's empty live region also has role="alert", so select the Banner
      // by its text. The chat client retries the 500 before reporting it.
      const errorAlert = page.getByRole('alert').filter({ hasText: /error/i });
      await expect(errorAlert).toBeVisible({ timeout: 15000 });
    });

    test('User sees an error alert when the endpoint URL is invalid', async ({
      page,
      request,
    }) => {
      // Set up GraphQL mocks so ChatCardQuery returns url: null
      await loginAsAdmin(page, request);
      await page.evaluate(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
      });

      await setupGraphQLMocks(page, {
        ChatPageQuery: () => chatPageQueryMockResponse(),
        ChatCardQuery: (vars) =>
          chatCardQueryNullUrlMockResponse(vars.deploymentId),
        MyDeploymentSelectQuery: () => deploymentSelectQueryMockResponse(),
        // Same `deployment(id:)` record as ChatCardQuery: a valid URL here
        // would overwrite the mocked null URL in the Relay store.
        DeploymentSelectValueQuery: (vars) => {
          const response = deploymentSelectValueQueryMockResponse(
            vars.deploymentId,
          );
          return {
            deployment: {
              ...response.deployment,
              networkAccess: { endpointUrl: null },
            },
          };
        },
        DeploymentTokenSelectQuery: (vars) =>
          deploymentTokenSelectQueryMockResponse(vars.deploymentId),
      });

      await page.route('**/v1/models', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(modelsApiMockResponse(MOCK_MODEL_ID)),
        });
      });

      // Navigate to the chat page
      await navigateTo(page, 'chat');

      // ChatCard renders `t('error.InvalidBaseURL')` as an Astryx error
      // Banner (role="alert") when the deployment has no endpoint URL.
      await expect(
        page
          .getByRole('alert')
          .filter({ hasText: 'Endpoint URL is not valid.' }),
      ).toBeVisible({ timeout: 15000 });

      // The text input should be disabled
      await expect(
        page.getByLabel('Type your message here...'),
      ).toHaveAttribute('contenteditable', 'false', {
        timeout: 10000,
      });
    });

    test('User sees an error notification when model fetching fails', async ({
      page,
      request,
    }) => {
      // Setup base mocks
      await loginAsAdmin(page, request);
      await page.evaluate(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
      });

      await setupGraphQLMocks(page, {
        ChatPageQuery: () => chatPageQueryMockResponse(),
        ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
        MyDeploymentSelectQuery: () => deploymentSelectQueryMockResponse(),
        DeploymentSelectValueQuery: (vars) =>
          deploymentSelectValueQueryMockResponse(vars.deploymentId),
        DeploymentTokenSelectQuery: (vars) =>
          deploymentTokenSelectQueryMockResponse(vars.deploymentId),
      });

      // Models API returns HTTP 401 to trigger an error notification
      await page.route('**/v1/models', async (route) => {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Unauthorized' }),
        });
      });

      // Navigate to the chat page — model fetch happens on load
      await navigateTo(page, 'chat');

      // ChatCard suppresses the notification for the first (on-load) fetch and
      // shows CustomModelForm instead; its "Refresh Model Information" button
      // refetches the models, and that failure raises the notification.
      const refreshButton = page.getByRole('button', {
        name: 'Refresh Model Information',
      });
      await expect(refreshButton).toBeVisible({ timeout: 15000 });
      await refreshButton.click();

      // `appMessage.error` is an Astryx toast: "Error fetching models: <reason>".
      await expect(
        page.getByText(/^Error fetching models: /).first(),
      ).toBeVisible({ timeout: 15000 });

      // The chat card is still rendered (no crash); the composer stays
      // disabled, which renders it hidden, so check it is still attached.
      await expect(refreshButton).toBeVisible();
      await expect(page.getByLabel('Type your message here...')).toBeAttached();
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 4. Multi-Pane Setup
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Multi-Pane Setup',
  { tag: ['@chat', '@functional', '@regression'] },
  () => {
    test.beforeEach(async ({ page }) => {
      // Use addInitScript so localStorage is cleared before the page loads.
      // page.evaluate on about:blank would throw a SecurityError.
      await page.addInitScript(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
      });
    });

    test('User can add a second chat pane by clicking the compare button', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      // Wait for the chat card to be ready
      await expect(page.getByLabel('Type your message here...')).toBeVisible({
        timeout: 10000,
      });

      // Locate and click the "Compare" button (ArrowRightLeftIcon, accessible
      // name t('chatui.CreateCompareChat') = "Add comparison chat")
      const compareButton = page.getByRole('button', {
        name: 'Add comparison chat',
      });
      await compareButton.first().click();

      // A second ChatCard should now be visible
      const chatInputs = page.getByLabel('Type your message here...');
      await expect(chatInputs).toHaveCount(2, { timeout: 10000 });

      // The sync toggle should be visible in both panes (only shown when
      // closable/multi-pane) — SyncSwitch's accessible name is "Sync chat input"
      const syncTogglePane1 = page.getByRole('button', {
        name: 'Sync chat input',
      });
      await expect(syncTogglePane1.first()).toBeVisible({ timeout: 10000 });
    });

    test('User can close a chat pane when multiple panes are open', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      await expect(page.getByLabel('Type your message here...')).toBeVisible({
        timeout: 10000,
      });

      // Clone a second pane
      // Button layout for single pane: nth(0)=detail-page, nth(1)=control, nth(2)=compare, nth(3)=more
      const compareButton = page.getByRole('button', {
        name: 'Add comparison chat',
      });
      await compareButton.first().click();

      // Verify two panes are visible
      await expect(page.getByLabel('Type your message here...')).toHaveCount(
        2,
        {
          timeout: 10000,
        },
      );

      // In the second pane, click the "More actions" menu button.
      // `.astryx-card` nth(0)=page card, nth(1)=first chat card,
      // nth(2)=second chat card (Astryx `Card` renders `astryx-card`; antd's
      // `.ant-card` is gone).
      const secondCardMoreButton = page
        .locator('.astryx-card')
        .nth(2)
        .getByRole('button', { name: 'More actions' });
      await secondCardMoreButton.click();

      // Click "Delete Chat" in the dropdown menu (chatui.DeleteChattingSession = "Delete Chat")
      await page
        .getByRole('menuitem', { name: /delete chat/i })
        .first()
        .click();

      // Only one pane remains
      await expect(page.getByLabel('Type your message here...')).toHaveCount(
        1,
        {
          timeout: 10000,
        },
      );

      // The sync toggle is no longer visible (single pane has no sync toggle)
      await expect(
        page.getByRole('button', { name: 'Sync chat input' }),
      ).toHaveCount(0, { timeout: 5000 });
    });

    test('User cannot add more than 10 chat panes', async ({
      page,
      request,
    }) => {
      // Setup: login, install mocks, navigate to /chat
      await setupChatPage(page, request);

      await expect(page.getByLabel('Type your message here...')).toBeVisible({
        timeout: 10000,
      });

      // Click the "Add comparison chat" button 10 times to bring the total to
      // 11 panes. isClonable(chatLength) = chatLength <= 10, so cloneable
      // becomes false at 11 panes.
      for (let i = 0; i < 10; i++) {
        const compareButton = page
          .getByRole('button', { name: 'Add comparison chat' })
          .first();
        await compareButton.click();
        // Wait for the new pane to appear before clicking again
        await expect(page.getByLabel('Type your message here...')).toHaveCount(
          i + 2,
          { timeout: 10000 },
        );
      }

      // Verify 11 chat cards are visible (the maximum allowed)
      await expect(page.getByLabel('Type your message here...')).toHaveCount(
        11,
        {
          timeout: 10000,
        },
      );

      // The "Add comparison chat" button should no longer be visible
      // (cloneable = false when count > 10)
      await expect(
        page.getByRole('button', { name: 'Add comparison chat' }),
      ).toHaveCount(0, { timeout: 5000 });
    });

    test('User can select different endpoints in each chat pane', async ({
      page,
      request,
    }) => {
      // Setup with two endpoints available
      await setupChatPageWithTwoEndpoints(page, request);

      await expect(page.getByLabel('Type your message here...')).toBeVisible({
        timeout: 10000,
      });

      // Clone a second pane
      // Button layout for single pane: nth(0)=detail-page, nth(1)=control, nth(2)=compare, nth(3)=more
      const compareButton = page.getByRole('button', {
        name: 'Add comparison chat',
      });
      await compareButton.first().click();

      // Verify two panes are visible
      await expect(page.getByLabel('Type your message here...')).toHaveCount(
        2,
        {
          timeout: 10000,
        },
      );

      // One deployment selector per pane, in pane order. `DeploymentSelect`
      // renders a `BAIComplexSelect` with `label={t('chatui.Deployment')}` +
      // `isLabelHidden`, so its combobox trigger's accessible name is
      // "Deployment" and its text content is the selected deployment name —
      // no `.astryx-card` index and no `[title]` attribute needed.
      const deploymentTriggers = page.getByRole('combobox', {
        name: 'Deployment',
        exact: true,
      });
      await expect(deploymentTriggers).toHaveCount(2, { timeout: 10000 });

      // In the second pane, open the endpoint selector dropdown
      await deploymentTriggers.nth(1).click();

      // Select the second mock endpoint (BAIComplexSelect popup rows are
      // `role="option"` — see P26-2 in BAIComplexSelect.tsx)
      await page.getByRole('option', { name: 'mock-endpoint-b' }).click();

      // The second pane's endpoint selector shows the second endpoint
      await expect(deploymentTriggers.nth(1)).toHaveText('mock-endpoint-b', {
        timeout: 10000,
      });

      // The first pane's endpoint selector still shows the original endpoint
      await expect(deploymentTriggers.nth(0)).toHaveText('mock-endpoint', {
        timeout: 5000,
      });
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 7. Chat Parameters
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Chat Parameters', { tag: ['@chat', '@functional'] }, () => {
  test.beforeEach(async ({ page }) => {
    // Use addInitScript so localStorage is cleared before the page loads.
    // page.evaluate on about:blank would throw a SecurityError.
    await page.addInitScript(() => {
      localStorage.removeItem('backendaiwebui.cache.chat_history');
    });
  });

  test('User can open the chat parameters panel and adjust temperature', async ({
    page,
    request,
  }) => {
    // Setup: login, install mocks, navigate to /chat
    await setupChatPage(page, request);

    await expect(page.getByLabel('Type your message here...')).toBeVisible({
      timeout: 10000,
    });

    // The parameters trigger is a `SlidersHorizontal` IconButton labelled
    // t('chatui.chat.parameter.Title') = "Parameters" (ChatHeader.tsx); the
    // antd icon-derived name 'control' is gone.
    const parametersButton = page.getByRole('button', { name: 'Parameters' });
    await parametersButton.click();

    // Astryx `Popover` stamps role="dialog" on its content wrapper
    // (usePopover.tsx, default role). ChatHeader passes no `label`, so the
    // dialog is unnamed and has to be identified by its content.
    const popover = page.getByRole('dialog').filter({ hasText: 'Parameters' });
    await expect(popover).toBeVisible({ timeout: 10000 });

    // The "use parameters" toggle is an Astryx `Switch` (role="switch")
    // labelled "Parameters" with `isLabelHidden` (ChatParametersSliders.tsx)
    const useParamsToggle = popover.getByRole('switch', { name: 'Parameters' });
    await expect(useParamsToggle).toBeVisible({ timeout: 10000 });

    // Enable the "Use Parameters" option by clicking the switch
    await useParamsToggle.click();

    // Verify the "Temperature" slider is present
    // (chatui.chat.parameter.label.Temperature = "Temperature")
    await expect(popover.getByText('Temperature')).toBeVisible({
      timeout: 10000,
    });

    // Close the popover by clicking somewhere outside of it (e.g., the chat message area)
    await page.getByLabel('Type your message here...').click();

    // Verify the popover closed — the native popover leaves the subtree in the
    // DOM, so assert it left the accessibility tree instead.
    await expect(popover).toHaveCount(0, { timeout: 5000 });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. Chat from the admin menu (/admin/chat, /project/:name/admin/chat)
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Chat from the Admin Menu',
  { tag: ['@regression', '@chat', '@functional'] },
  () => {
    const escapeRegExp = (value: string) =>
      value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // The scope each ScopedDeploymentSelectQuery request asked for.
    let requestedScopes: Array<Record<string, unknown>> = [];

    test.beforeEach(async ({ page, request }) => {
      requestedScopes = [];
      // The superadmin intro tours otherwise cover the admin pages.
      await page.addInitScript(() => {
        localStorage.removeItem('backendaiwebui.cache.chat_history');
        localStorage.setItem(
          'backendaiwebui.settings.user.has_opened_tour_back_to_user_view',
          'true',
        );
        localStorage.setItem(
          'backendaiwebui.settings.user.has_opened_tour_back_to_admin_settings',
          'true',
        );
      });
      await loginAsAdmin(page, request);

      await setupGraphQLMocks(page, {
        ChatPageQuery: () => chatPageQueryMockResponse(),
        ChatCardQuery: (vars) => chatCardQueryMockResponse(vars.deploymentId),
        ScopedDeploymentSelectQuery: (vars) => {
          requestedScopes.push(vars.scope);
          return scopedDeploymentSelectQueryMockResponse();
        },
        DeploymentSelectValueQuery: (vars) =>
          deploymentSelectValueQueryMockResponse(vars.deploymentId),
        DeploymentTokenSelectQuery: (vars) =>
          deploymentTokenSelectQueryMockResponse(vars.deploymentId),
      });
      await page.route('**/v1/models', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(modelsApiMockResponse(MOCK_MODEL_ID)),
        });
      });
    });

    const expectScopedDeploymentOptions = async (page: Page) => {
      await expect(page.getByLabel('Type your message here...')).toBeVisible({
        timeout: 15000,
      });
      const deploymentTrigger = page.getByRole('combobox', {
        name: 'Deployment',
        exact: true,
      });
      await expect(deploymentTrigger).toHaveText('mock-endpoint', {
        timeout: 10000,
      });
      await deploymentTrigger.click();
      // Both deployments of the scope, including one the admin does not own.
      await expect(
        page.getByRole('option', { name: 'mock-endpoint', exact: true }),
      ).toBeVisible({ timeout: 10000 });
      await expect(
        page.getByRole('option', { name: 'mock-endpoint-b', exact: true }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
    };

    test('Superadmin can open Chat from the admin console menu and see the domain deployments', async ({
      page,
    }) => {
      // 1. Open the admin console
      await navigateTo(page, 'admin/dashboard');
      await expect(page).toHaveURL(/\/admin\/dashboard/);

      // 2. Click Chat under the Playground group of the side menu
      const playground = page
        .getByRole('navigation', { name: 'Side navigation' })
        .getByRole('group', { name: 'Playground' });
      await playground.getByRole('link', { name: 'Chat', exact: true }).click();
      await expect(page).toHaveURL(/\/admin\/chat(\/|\?|$)/, {
        timeout: 15000,
      });

      // 3. The admin console has no ambient project: no project selector
      await expect(
        page.getByRole('button', { name: 'Select Project' }),
      ).toHaveCount(0);

      // 4. The deployment select lists the domain's deployments
      await expectScopedDeploymentOptions(page);
      expect(requestedScopes.length).toBeGreaterThan(0);
      expect(requestedScopes.at(-1)).toEqual({
        domain: [{ value: expect.any(String) }],
      });
    });

    test('Project admin can open Chat from the project admin menu and see the project deployments', async ({
      page,
    }) => {
      // 1. Find the current project, then open its project admin pages
      await navigateTo(page, 'summary');
      await expect(page).toHaveURL(/\/project\/[^/]+\/dashboard/, {
        timeout: 15000,
      });
      const projectName =
        new URL(page.url()).pathname.match(/^\/project\/([^/]+)\//)?.[1] ?? '';
      expect(projectName).not.toBe('');
      await navigateTo(page, `project/${projectName}/admin/dashboard`);
      await expect(page).toHaveURL(
        new RegExp(`/project/${escapeRegExp(projectName)}/admin/dashboard`),
      );

      // 2. Click Chat under the Playground group of the side menu
      const playground = page
        .getByRole('navigation', { name: 'Side navigation' })
        .getByRole('group', { name: 'Playground' });
      await playground.getByRole('link', { name: 'Chat', exact: true }).click();
      await expect(page).toHaveURL(
        new RegExp(`/project/${escapeRegExp(projectName)}/admin/chat(/|\\?|$)`),
        { timeout: 15000 },
      );

      // 3. The deployment select lists every deployment of the project
      await expectScopedDeploymentOptions(page);
      expect(requestedScopes.length).toBeGreaterThan(0);
      expect(requestedScopes.at(-1)).toEqual({
        project: [{ value: expect.any(String) }],
      });
    });
  },
);
