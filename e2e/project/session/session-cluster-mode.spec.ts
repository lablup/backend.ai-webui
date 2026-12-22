// spec: e2e/.agent-output/test-plan-session-cluster-mode.md
// seed: e2e/seed.spec.ts
import { skipUnlessWebUIVersion } from '../../utils/feature-gate-util';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

/** Opens launcher step 2 and waits for the Cluster mode section. */
async function navigateToClusterModeSection(page: Page) {
  await navigateTo(page, 'session/start');
  await page
    .getByRole('button', {
      name: 'Go to step 2: Environments & Resource Allocation',
    })
    // The launcher's first render waits on a dozen serial queries.
    .click({ timeout: 60_000 });
  await expect(page.getByText('Cluster mode')).toBeVisible({ timeout: 10000 });
}

function clusterSizeInput(page: Page) {
  return page
    .locator('.uic-form-item')
    .filter({ hasText: 'Cluster mode' })
    .getByRole('spinbutton');
}

const SIZE_ONE_WARNING =
  'Multi-node with size 1 will be created as a single-node session.';

// InputNumberWithSlider draws an aria-hidden copy of its item's messages under
// the input and keeps the item's own list for assistive tech only (by design).
function sizeOneWarning(page: Page) {
  return page.locator('.bai-input-slider__explain').getByText(SIZE_ONE_WARNING);
}

function sizeOneWarningForAssistiveTech(page: Page) {
  return page
    .locator('.uic-form-item__explain:not(.bai-input-slider__explain)')
    .getByText(SIZE_ONE_WARNING);
}

/**
 * Runtime half of the @requires-webui-v26.4 gate (FR-3114): the size-1
 * warning (FR-2381) first shipped in WebUI v26.4.
 */
async function skipUnlessSizeOneWarningAvailable(page: Page): Promise<void> {
  await skipUnlessWebUIVersion(
    page,
    '26.4',
    'Multi-node size-1 warning requires the cluster-mode items in ResourceAllocationFormItems (FR-2381, @requires-webui-v26.4)',
  );
}

test.describe(
  'Session Launcher Cluster Mode',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request, { defer: true });
    });

    test(
      'User sees the size-1 warning with Multi Node, loses it on Single Node, and sees it again on Multi Node',
      { tag: ['@regression', '@requires-webui-v26.4'] },
      async ({ page }) => {
        await navigateToClusterModeSection(page);
        const multiNodeRadio = page.getByRole('radio', { name: 'Multi Node' });
        const singleNodeRadio = page.getByRole('radio', {
          name: 'Single Node',
        });
        const warningMessage = sizeOneWarning(page);

        await test.step('Multi Node with size 1 shows the warning', async () => {
          await multiNodeRadio.click();
          await expect(multiNodeRadio).toBeChecked();
          await expect(clusterSizeInput(page)).toHaveValue('1');
          await skipUnlessSizeOneWarningAvailable(page);
          await expect(warningMessage).toBeVisible();
          await expect(sizeOneWarningForAssistiveTech(page)).toHaveCount(1);
        });

        await test.step('switching to Single Node dismisses it', async () => {
          await singleNodeRadio.click();
          await expect(warningMessage).toBeHidden({ timeout: 5000 });
        });

        await test.step('switching back to Multi Node keeps size 1 and shows it again', async () => {
          await multiNodeRadio.click();
          await expect(clusterSizeInput(page)).toHaveValue('1');
          await expect(warningMessage).toBeVisible({ timeout: 5000 });
        });
      },
    );

    test(
      'User sees no warning with Single Node mode and cluster size 1',
      { tag: ['@smoke', '@smoke-admin', '@regression'] },
      async ({ page }) => {
        await navigateToClusterModeSection(page);
        const singleNodeRadio = page.getByRole('radio', {
          name: 'Single Node',
        });
        await singleNodeRadio.click();
        await expect(singleNodeRadio).toBeChecked();
        await expect(clusterSizeInput(page)).toHaveValue('1');
        await expect(sizeOneWarning(page)).toBeHidden({ timeout: 5000 });
      },
    );

    // The tests below need a server that allows cluster size > 1; the test
    // server caps the spinbutton at aria-valuemax="1".
    test.skip('User sees warning when manually resetting cluster size to 1 after it was greater than 1', async ({
      page,
    }) => {
      await navigateToClusterModeSection(page);
      await page.getByRole('radio', { name: 'Multi Node' }).click();
      const warningMessage = sizeOneWarning(page);

      await clusterSizeInput(page).fill('2');
      await clusterSizeInput(page).press('Tab');
      await expect(warningMessage).toBeHidden({ timeout: 5000 });

      await clusterSizeInput(page).fill('1');
      await clusterSizeInput(page).press('Tab');
      await expect(warningMessage).toBeVisible({ timeout: 5000 });
    });

    test.skip('User dismisses warning by increasing cluster size from 1 to 2', async ({
      page,
    }) => {
      await navigateToClusterModeSection(page);
      await page.getByRole('radio', { name: 'Multi Node' }).click();
      await expect(clusterSizeInput(page)).toHaveValue('1');
      const warningMessage = sizeOneWarning(page);
      await expect(warningMessage).toBeVisible({ timeout: 5000 });

      await clusterSizeInput(page).fill('2');
      await clusterSizeInput(page).press('Tab');
      await expect(warningMessage).toBeHidden({ timeout: 5000 });
    });

    test.skip('User sees no warning with Multi Node mode and cluster size greater than 1', async ({
      page,
    }) => {
      await navigateToClusterModeSection(page);
      await page.getByRole('radio', { name: 'Multi Node' }).click();
      await clusterSizeInput(page).fill('2');
      await clusterSizeInput(page).press('Tab');
      await expect(clusterSizeInput(page)).toHaveValue('2');
      await expect(sizeOneWarning(page)).toBeHidden({ timeout: 5000 });
    });
  },
);
