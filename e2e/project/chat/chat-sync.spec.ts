// spec: e2e/.agent-output/test-plan-chat.md
// Sections: 5 (Sync Input Propagation), 6 (Sync Toggle Off — Input Isolation)
import {
  setupChatPage,
  setupChatPageWithTwoEndpoints,
} from './mocking/chat-mock-data';
import { test, expect, Page } from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Clicks the "Compare" button to clone the current pane and waits until
 * there are `expectedCount` chat input fields visible.
 */
async function addComparePane(
  page: Page,
  expectedCount: number,
): Promise<void> {
  // ChatHeader's compare action is a lucide `ArrowRightLeftIcon` text Button
  // whose accessible name is t('chatui.CreateCompareChat') = "Add comparison
  // chat". addComparePane is always called from single-pane state, so this
  // is unambiguous.
  const compareButton = page.getByRole('button', {
    name: 'Add comparison chat',
  });
  await compareButton.first().click();
  await expect(page.getByLabel('Type your message here...')).toHaveCount(
    expectedCount,
    { timeout: 10000 },
  );
}

/**
 * Returns the chat input for pane at zero-based index.
 * Uses nth() on all "Type your message here..." inputs.
 */
function getChatInput(page: Page, index: number) {
  return page.getByLabel('Type your message here...').nth(index);
}

/**
 * Returns the sync toggle button for a specific pane (card index).
 * The sync toggle appears only when more than one pane is open.
 */
function getSyncToggle(page: Page, cardIndex: number) {
  // `.astryx-card` nth(0) is the page-level Chat `Card`, nth(1+) are the
  // ChatCards (Astryx `Card` renders an `astryx-card` class; antd's
  // `.ant-card` is gone). The sync toggle is a `SyncSwitch` IconButton whose
  // accessible name is t('chatui.SyncInput') = "Sync chat input", only
  // rendered per-pane when closable (multi-pane).
  return page
    .locator('.astryx-card')
    .nth(cardIndex + 1)
    .getByRole('button', { name: 'Sync chat input' });
}

/**
 * Clicks a pane's sync toggle and waits until the new state is actually
 * committed, as reported by the SyncSwitch icon (ToggleRight = on,
 * ToggleLeft = off).
 *
 * ChatHeader wraps `onChangeSync` in `startTransition`, so the pane keeps its
 * previous `sync` value for a beat after the click. During that window the
 * pane still mirrors its input into the shared `synchronizedMessage` atom,
 * so typing right after the click can still propagate to the other panes.
 * Asserting on the icon is the only signal that the toggle has landed —
 * checking that the input was cleared does not work, because the clearing
 * effect is a no-op whenever the input is already empty.
 */
async function setSync(
  page: Page,
  cardIndex: number,
  enabled: boolean,
): Promise<void> {
  const toggle = getSyncToggle(page, cardIndex).first();
  await expect(toggle).toBeVisible({ timeout: 10000 });
  await toggle.click();
  await expect(
    toggle.locator(
      enabled ? 'svg.lucide-toggle-right' : 'svg.lucide-toggle-left',
    ),
  ).toBeVisible({ timeout: 10000 });
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Sync Input Propagation Across Two Panes
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Sync Input Propagation Across Two Panes',
  { tag: ['@chat', '@functional', '@regression'] },
  () => {
    test('User sees typed text and attachments propagate to all panes when sync is enabled', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request);
      await expect(getChatInput(page, 0)).toBeVisible({ timeout: 15000 });
      await addComparePane(page, 2);

      await test.step('both panes show the sync toggle', async () => {
        await expect(getSyncToggle(page, 0).first()).toBeVisible({
          timeout: 10000,
        });
        await expect(getSyncToggle(page, 1).first()).toBeVisible({
          timeout: 5000,
        });
      });

      await test.step('text typed in pane 1 appears in pane 2', async () => {
        await getChatInput(page, 0).click();
        await getChatInput(page, 0).fill('Synchronized message text');
        await expect(getChatInput(page, 1)).toHaveText(
          'Synchronized message text',
          { timeout: 10000 },
        );
      });

      await test.step('a file attached in pane 1 appears in pane 2', async () => {
        // One `ChatSender` "Attachments" button per pane, in pane order.
        const attachButtons = page.getByRole('button', {
          name: 'Attachments',
          exact: true,
        });
        await expect(attachButtons).toHaveCount(2, { timeout: 10000 });
        const fileChooserPromise = page.waitForEvent('filechooser');
        await attachButtons.nth(0).click();
        const fileChooser = await fileChooserPromise;
        // The smallest valid PNG (1x1).
        const smallPng = Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          'base64',
        );
        await fileChooser.setFiles([
          { name: 'test.png', mimeType: 'image/png', buffer: smallPng },
        ]);
        // ChatCard has no pane-level role or test id, so membership is by
        // count and DOM order: one `test.png` thumbnail per pane.
        const attachmentThumbnails = page.getByRole('img', {
          name: 'test.png',
        });
        await expect(attachmentThumbnails).toHaveCount(2, { timeout: 10000 });
        await expect(attachmentThumbnails.nth(0)).toBeVisible();
        await expect(attachmentThumbnails.nth(1)).toBeVisible();
      });
    });

    test('Sending a message from one synced pane triggers send in all other synced panes', async ({
      page,
      request,
    }) => {
      await setupChatPageWithTwoEndpoints(page, request);
      await expect(getChatInput(page, 0)).toBeVisible({ timeout: 15000 });
      await addComparePane(page, 2);

      // One "Deployment" combobox per pane, in pane order; its text is the
      // selected deployment name.
      const deploymentTriggers = page.getByRole('combobox', {
        name: 'Deployment',
        exact: true,
      });
      await expect(deploymentTriggers).toHaveCount(2, { timeout: 10000 });
      const secondChatCard = page.locator('.astryx-card').nth(2);

      await test.step('pane 2 switches to the second endpoint, pane 1 keeps its own', async () => {
        // Wait for pane 2's own /v1/models fetch for endpoint B.
        const modelsBResponsePromise = page.waitForResponse(
          (response) =>
            response.url().includes('mock-chat-endpoint-b') &&
            response.url().includes('/v1/models'),
        );
        await deploymentTriggers.nth(1).click();
        await page.getByRole('option', { name: 'mock-endpoint-b' }).click();
        await modelsBResponsePromise;
        await expect(deploymentTriggers.nth(1)).toHaveText('mock-endpoint-b', {
          timeout: 10000,
        });
        await expect(deploymentTriggers.nth(0)).toHaveText('mock-endpoint', {
          timeout: 5000,
        });
        // The model refetch disables pane 2's input; a send before it settles
        // would go out with a stale model.
        await expect(getChatInput(page, 1)).toHaveAttribute(
          'contenteditable',
          'true',
          { timeout: 10000 },
        );
        // An unscoped getByText also matches a hidden node with the same label.
        await expect(
          secondChatCard.getByRole('button', { name: 'Select Model' }),
        ).toContainText('gpt-mock-model-b', { timeout: 10000 });
      });

      await test.step('one send reaches both endpoints', async () => {
        await expect(getSyncToggle(page, 0).first()).toBeVisible({
          timeout: 10000,
        });
        await expect(getSyncToggle(page, 1).first()).toBeVisible({
          timeout: 5000,
        });
        await getChatInput(page, 0).click();
        await getChatInput(page, 0).fill('Multi-endpoint test');
        await expect(getChatInput(page, 1)).toHaveText('Multi-endpoint test', {
          timeout: 10000,
        });
        await getChatInput(page, 0).press('Enter');

        const firstChatCard = page.locator('.astryx-card').nth(1);
        await expect(
          firstChatCard.getByText('Multi-endpoint test').first(),
        ).toBeVisible({ timeout: 10000 });
        await expect(
          firstChatCard.getByText('Response from endpoint A').first(),
        ).toBeVisible({ timeout: 15000 });
        await expect(
          secondChatCard.getByText('Multi-endpoint test').first(),
        ).toBeVisible({ timeout: 10000 });
        await expect(
          secondChatCard.getByText('Response from endpoint B').first(),
        ).toBeVisible({ timeout: 15000 });
      });
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// 6. Sync Toggle Off — Input Isolation
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Sync Toggle Off — Input Isolation',
  { tag: ['@chat', '@functional', '@regression'] },
  () => {
    test('User can turn sync off to isolate a pane and turn it back on', async ({
      page,
      request,
    }) => {
      await setupChatPage(page, request);
      await expect(getChatInput(page, 0)).toBeVisible({ timeout: 15000 });
      await addComparePane(page, 2);
      const firstChatCard = page.locator('.astryx-card').nth(1);
      const secondChatCard = page.locator('.astryx-card').nth(2);

      await test.step("turning sync off clears the pane's synced input", async () => {
        await getChatInput(page, 0).click();
        await getChatInput(page, 0).fill('Pre-disable text');
        await expect(getChatInput(page, 1)).toHaveText('Pre-disable text', {
          timeout: 10000,
        });
        await setSync(page, 0, false);
        await expect(getChatInput(page, 0)).toHaveText('', { timeout: 10000 });
      });

      await test.step('text typed in the unsynced pane stays there', async () => {
        await getChatInput(page, 0).click();
        await getChatInput(page, 0).fill('Isolated pane text');
        // Short: the text is expected NOT to arrive.
        await expect(getChatInput(page, 1)).not.toHaveText(
          'Isolated pane text',
          { timeout: 3000 },
        );
        await expect(getChatInput(page, 0)).toHaveText('Isolated pane text');
      });

      await test.step('sending from the unsynced pane does not send in pane 2', async () => {
        await getChatInput(page, 0).fill('First pane only message');
        await getChatInput(page, 0).press('Enter');
        await expect(
          firstChatCard.getByText('First pane only message').first(),
        ).toBeVisible({ timeout: 10000 });
        await expect(
          firstChatCard.getByText('Hello from mock!').first(),
        ).toBeVisible({ timeout: 15000 });
        await expect(
          secondChatCard.getByText('First pane only message'),
        ).not.toBeVisible({ timeout: 5000 });
        await expect(
          secondChatCard.getByText('Hello from mock!'),
        ).not.toBeVisible({ timeout: 3000 });
      });

      await test.step('turning sync back on resumes propagation', async () => {
        await getChatInput(page, 0).click();
        await getChatInput(page, 0).fill('Not synced text');
        await expect(getChatInput(page, 1)).not.toHaveText('Not synced text', {
          timeout: 3000,
        });
        await setSync(page, 0, true);
        // Toggling sync clears the input.
        await expect(getChatInput(page, 0)).toHaveText('', { timeout: 10000 });
        await getChatInput(page, 0).click();
        await getChatInput(page, 0).fill('Re-synced text');
        await expect(getChatInput(page, 1)).toHaveText('Re-synced text', {
          timeout: 10000,
        });
      });
    });
  },
);
