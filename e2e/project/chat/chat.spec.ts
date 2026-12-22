// spec: e2e/.agent-output/test-plan-chat.md
// Sections: 1 (Basic Chat Flow), 2 (Chat History), 3 (Error Handling),
//           4 (Multi-Pane Setup), 7 (Chat Parameters)
import {
  setupChatPage,
  chatCardQueryNullUrlMockResponse,
  deploymentSelectValueQueryMockResponse,
  makeSseResponse,
  MOCK_MODEL_ID,
} from './mocking/chat-mock-data';
import { test, expect, type Page } from '@playwright/test';

function chatInput(page: Page) {
  return page.getByLabel('Type your message here...');
}

async function sendAndWaitForReply(
  page: Page,
  message: string,
  reply = 'Hello from mock!',
) {
  await chatInput(page).fill(message);
  await chatInput(page).press('Enter');
  await expect(
    page.getByTestId('chat-message-list').getByText(message, { exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.getByText(reply).first()).toBeVisible({ timeout: 15000 });
}

async function openHistoryDrawer(page: Page) {
  await page.getByRole('button', { name: 'History' }).first().click();
  const drawer = page.getByRole('complementary', { name: 'History' });
  await expect(drawer).toBeVisible({ timeout: 10000 });
  return drawer;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Basic Chat Flow (Single Pane) + 7. Chat Parameters
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Basic Chat Flow', { tag: ['@chat', '@functional'] }, () => {
  test('User can chat over several turns, clear the conversation and adjust parameters', async ({
    page,
    request,
  }) => {
    await setupChatPage(page, request);
    const input = chatInput(page);
    const messageList = page.getByTestId('chat-message-list');

    await test.step('the endpoint and model selectors are shown', async () => {
      await expect(page.getByText('mock-endpoint').first()).toBeVisible({
        timeout: 15000,
      });
      await expect(page.getByText(MOCK_MODEL_ID).first()).toBeVisible({
        timeout: 10000,
      });
      await expect(input).toBeVisible({ timeout: 10000 });
      // Assert the option itself, so an options-loading regression cannot
      // pass on the trigger's label alone.
      await page.getByText(MOCK_MODEL_ID).first().click();
      await expect(
        page.getByRole('option', { name: MOCK_MODEL_ID, exact: true }),
      ).toBeVisible({ timeout: 10000 });
      await page.keyboard.press('Escape');
    });

    await test.step('a sent message gets a streamed reply and the input clears', async () => {
      await input.click();
      await sendAndWaitForReply(page, 'What is Backend.AI?');
      await expect(input).toHaveText('');
    });

    await test.step('a follow-up message gets its own reply', async () => {
      await page.unroute('**/v1/chat/completions');
      await page.route('**/v1/chat/completions', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'text/event-stream',
          body: makeSseResponse('Second response from mock!'),
        });
      });
      await sendAndWaitForReply(
        page,
        'Tell me more.',
        'Second response from mock!',
      );
      await expect(messageList.getByText('What is Backend.AI?')).toBeVisible();
      await expect(messageList.getByText('Hello from mock!')).toBeVisible();
    });

    await test.step('Clear Chat empties the thread but keeps the title', async () => {
      await expect(
        page.getByRole('heading', { name: 'What is Backend.AI?' }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'more' }).first().click();
      await page
        .getByRole('menuitem', { name: /clear chat/i })
        .first()
        .click();
      await expect(messageList).toBeVisible();
      await expect(messageList.getByText('What is Backend.AI?')).toBeHidden({
        timeout: 10000,
      });
      await expect(messageList.getByText('Tell me more.')).toBeHidden();
      await expect(
        page.getByRole('heading', { name: 'What is Backend.AI?' }),
      ).toBeVisible();
      await expect(page.getByText('Hello from mock!')).not.toBeVisible();
      await expect(input).toHaveAttribute('contenteditable', 'true');
    });

    await test.step('the parameters popover shows Temperature and closes on an outside click', async () => {
      await page.getByRole('button', { name: 'Parameters' }).click();
      // Astryx `Popover` content is an unnamed role="dialog".
      const popover = page
        .getByRole('dialog')
        .filter({ hasText: 'Parameters' });
      await expect(popover).toBeVisible({ timeout: 10000 });
      const useParamsToggle = popover.getByRole('switch', {
        name: 'Parameters',
      });
      await expect(useParamsToggle).toBeVisible({ timeout: 10000 });
      await useParamsToggle.click();
      await expect(popover.getByText('Temperature')).toBeVisible({
        timeout: 10000,
      });
      // The expanded popover covers the composer, so click the breadcrumb.
      await page.getByRole('navigation', { name: 'Breadcrumb' }).click();
      await expect(popover).toHaveCount(0, { timeout: 5000 });
    });
  });

  test('User can stop a streaming response mid-generation', async ({
    page,
    request,
  }) => {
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
    await setupChatPage(page, request);

    const input = chatInput(page);
    await expect(input).toBeVisible({ timeout: 15000 });
    await input.fill('Generate a long response.');
    await input.press('Enter');
    await expect(
      page.getByText('Generate a long response.').first(),
    ).toBeVisible({ timeout: 10000 });
    // The first chunk has rendered while the stream is still open
    await expect(page.getByText('Starting...').first()).toBeVisible({
      timeout: 15000,
    });

    const stopButton = page
      .getByRole('button', { name: /stop|cancel/i })
      .or(
        page.locator(
          'button[aria-label*="stop" i], button[aria-label*="cancel" i]',
        ),
      );
    await expect(stopButton.first()).toBeVisible({ timeout: 10000 });
    await stopButton.first().click();
    await expect(stopButton.first()).not.toBeVisible({ timeout: 10000 });

    // The Astryx composer is a contenteditable div, so its enabled state is
    // the `contenteditable` attribute.
    await expect(input).toHaveAttribute('contenteditable', 'true', {
      timeout: 10000,
    });
    await expect(
      page.locator('[role="alert"][class*="error"]'),
    ).not.toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Chat History Persistence
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Chat History Persistence',
  { tag: ['@chat', '@functional', '@regression'] },
  () => {
    test('User can find, reopen and delete previous chat sessions in the history drawer', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request);
      const messageList = page.getByTestId('chat-message-list');
      await expect(chatInput(page)).toBeVisible({ timeout: 15000 });

      await sendAndWaitForReply(page, 'First session message');

      await test.step('a new chat starts empty and joins the history', async () => {
        await page.getByRole('button', { name: 'New Chat' }).first().click();
        await expect(messageList.getByText('First session message')).toBeHidden(
          { timeout: 5000 },
        );
        await sendAndWaitForReply(page, 'Second session message');
      });

      const drawer = await openHistoryDrawer(page);
      await test.step('each entry is labelled after its first message and reopens', async () => {
        await expect(drawer.getByRole('row').first()).toBeVisible({
          timeout: 10000,
        });
        await expect(drawer.getByText('First session message')).toBeVisible({
          timeout: 10000,
        });
        await expect(drawer.getByText('Second session message')).toBeVisible({
          timeout: 10000,
        });
        await drawer.getByText('First session message').click();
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

      await test.step('a session that is not open can be deleted from the drawer', async () => {
        await drawer
          .getByRole('row')
          .filter({ hasText: 'Second session message' })
          .first()
          .getByRole('button')
          .first()
          .click();
        await expect(drawer.getByText('Second session message')).toBeHidden({
          timeout: 10000,
        });
        await expect(drawer.getByText('First session message')).toBeVisible();
      });
    });

    test('User can rename the open chat session and is sent to a new chat after deleting it', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request);
      await expect(chatInput(page)).toBeVisible({ timeout: 15000 });
      await sendAndWaitForReply(page, 'Hello');

      await test.step('renaming from the page title updates the history entry', async () => {
        // EditableChatTitle's IconButton, labelled t('button.Edit').
        await page.getByRole('button', { name: 'Edit' }).first().click();
        const titleInput = page.getByRole('textbox').first();
        await titleInput.clear();
        await titleInput.fill('My Renamed Session');
        await titleInput.press('Enter');
        await expect(page.getByText('My Renamed Session').first()).toBeVisible({
          timeout: 10000,
        });
      });

      const drawer = await openHistoryDrawer(page);
      await expect(drawer.getByText('My Renamed Session')).toBeVisible({
        timeout: 10000,
      });

      await test.step('deleting the open session redirects to a blank chat', async () => {
        await drawer
          .getByRole('row')
          .filter({ hasText: 'My Renamed Session' })
          .first()
          .getByRole('button')
          .first()
          .click();
        await page.waitForURL(/\/chat$/, { timeout: 10000 });
        await expect(page.getByText('Hello from mock!')).not.toBeVisible({
          timeout: 5000,
        });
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
    test('User sees an error alert when the chat completions API returns an error response', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request, {
        completions: async (route) => {
          await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({
              message: 'Internal server error from model',
            }),
          });
        },
      });

      const input = chatInput(page);
      await expect(input).toBeVisible({ timeout: 15000 });
      await input.fill('Trigger an error');
      await input.press('Enter');

      // Astryx's empty live region also has role="alert", so select the Banner
      // by its text. The chat client retries the 500 before reporting it.
      await expect(
        page.getByRole('alert').filter({ hasText: /error/i }),
      ).toBeVisible({ timeout: 15000 });
    });

    test('User sees an error alert when the endpoint URL is invalid', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request, {
        graphql: {
          ChatCardQuery: (vars) =>
            chatCardQueryNullUrlMockResponse(vars.deploymentId),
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
        },
      });

      await expect(
        page
          .getByRole('alert')
          .filter({ hasText: 'Endpoint URL is not valid.' }),
      ).toBeVisible({ timeout: 15000 });
      await expect(chatInput(page)).toHaveAttribute(
        'contenteditable',
        'false',
        { timeout: 10000 },
      );
    });

    test('User sees an error notification when model fetching fails', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request, {
        models: async (route) => {
          await route.fulfill({
            status: 401,
            contentType: 'application/json',
            body: JSON.stringify({ message: 'Unauthorized' }),
          });
        },
      });

      // The on-load failure shows CustomModelForm without a notification; its
      // refresh button refetches, and that failure raises the notification.
      const refreshButton = page.getByRole('button', {
        name: 'Refresh Model Information',
      });
      await expect(refreshButton).toBeVisible({ timeout: 15000 });
      await refreshButton.click();
      await expect(
        page.getByText(/^Error fetching models: /).first(),
      ).toBeVisible({ timeout: 15000 });

      // No crash: the disabled (hidden) composer is still attached.
      await expect(refreshButton).toBeVisible();
      await expect(chatInput(page)).toBeAttached();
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
    test('User can close a comparison pane and add panes up to the limit of 11', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request);
      const inputs = chatInput(page);
      await expect(inputs).toBeVisible({ timeout: 15000 });
      const compareButton = page.getByRole('button', {
        name: 'Add comparison chat',
      });

      await test.step('a second pane can be closed from its More menu', async () => {
        await compareButton.first().click();
        await expect(inputs).toHaveCount(2, { timeout: 10000 });
        // `.astryx-card` nth(0) is the page card, nth(1+) the chat cards.
        await page
          .locator('.astryx-card')
          .nth(2)
          .getByRole('button', { name: 'More actions' })
          .click();
        await page
          .getByRole('menuitem', { name: /delete chat/i })
          .first()
          .click();
        await expect(inputs).toHaveCount(1, { timeout: 10000 });
        // A single pane has no sync toggle.
        await expect(
          page.getByRole('button', { name: 'Sync chat input' }),
        ).toHaveCount(0, { timeout: 5000 });
      });

      await test.step('no more panes can be added after the 11th', async () => {
        // isClonable(chatLength) = chatLength <= 10
        for (let i = 0; i < 10; i++) {
          await compareButton.first().click();
          await expect(inputs).toHaveCount(i + 2, { timeout: 10000 });
        }
        await expect(compareButton).toHaveCount(0, { timeout: 5000 });
      });
    });
  },
);
