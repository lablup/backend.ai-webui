// spec: e2e/.agent-output/test-plan-start-dashboard.md
// The Start page is retired (#10584): its five actions are member dashboard
// cards, and `/start` redirects to the dashboard keeping the query string.
import { purgeVFoldersByNameViaApi } from '../../utils/admin-api';
import { StartPage } from '../../utils/classes/common/StartPage';
import { FolderCreationModal } from '../../utils/classes/vfolder/FolderCreationModal';
import { skipUnlessWebUISetting } from '../../utils/feature-gate-util';
import {
  getVFolderRow,
  loginAsAdmin,
  loginAsUser,
} from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

// Board items load after their GraphQL queries, slowly under parallel workers.
const CARD_TIMEOUT = 30_000;

const START_CARD_TITLES = [
  'Create New Storage Folder',
  'Start Interactive Session',
  'Start Batch Session',
  'Start From URL',
];

function boardItem(page: Page, title: string) {
  return page.locator('.uic-board-item').filter({ hasText: title });
}

async function expectStartCards(page: Page) {
  for (const title of START_CARD_TITLES) {
    await expect(boardItem(page, title)).toBeVisible({ timeout: CARD_TIMEOUT });
  }
}

test.describe(
  'Start items on the dashboard',
  { tag: ['@regression', '@start', '@dashboard', '@functional'] },
  () => {
    test.describe('Card Rendering', () => {
      test('Admin can see all expected Start cards as draggable board items', async ({
        page,
        request,
      }) => {
        await loginAsAdmin(page, request, { path: 'dashboard' });
        await expectStartCards(page);

        await test.step('the board has draggable cards', async () => {
          const cards = page.locator('.uic-board-item');
          expect(await cards.count()).toBeGreaterThanOrEqual(2);
          await expect(
            page.locator('.uic-board-item__drag-handle').first(),
          ).toBeVisible();
        });
      });

      test('User can see all expected Start cards on the dashboard', async ({
        page,
        request,
      }) => {
        await loginAsUser(page, request, { path: 'dashboard' });
        await expectStartCards(page);
      });
    });

    test.describe('Create Folder Action', () => {
      const folderName = `e2e-start-folder-${Date.now()}`;

      test.afterEach(async () => {
        await purgeVFoldersByNameViaApi([folderName]);
      });

      test('Admin can create a folder from the Start card and be redirected to the Data page', async ({
        page,
        request,
      }) => {
        await loginAsAdmin(page, request, { path: 'dashboard' });

        await boardItem(page, 'Create New Storage Folder')
          .getByRole('button', { name: 'Create Folder' })
          .click();
        const modal = new FolderCreationModal(page);
        await modal.modalToBeVisible();
        await expect(page.getByLabel('Folder name')).toBeVisible();

        await test.step('an empty name is rejected', async () => {
          await (await modal.getCreateButton()).click();
          await expect(
            page
              .getByRole('dialog')
              .getByText(/Please enter folder name|required/i),
          ).toBeVisible();
        });

        await test.step('Cancel closes the modal', async () => {
          await page
            .getByRole('dialog')
            .getByRole('button', { name: 'Cancel' })
            .click();
          await expect(page.getByRole('dialog')).not.toBeVisible();
        });

        await test.step('create the folder and land on the Data page', async () => {
          await boardItem(page, 'Create New Storage Folder')
            .getByRole('button', { name: 'Create Folder' })
            .click();
          await modal.modalToBeVisible();
          await modal.fillFolderName(folderName);
          await modal.submit();
          await modal.waitForClosed();
          await expect(page).toHaveURL(/\/data/);
          await expect(getVFolderRow(page, folderName)).toBeVisible({
            timeout: 10_000,
          });
        });
      });
    });

    test.describe('Start Session Navigation', () => {
      test.beforeEach(async ({ page, request }) => {
        await loginAsAdmin(page, request, { path: 'dashboard' });
      });

      test('Admin can open the Session Launcher from the interactive and batch session cards', async ({
        page,
      }) => {
        await boardItem(page, 'Start Interactive Session')
          .getByRole('button', { name: 'Start Session' })
          .click();
        await expect(page).toHaveURL(/\/session\/start/);
        await expect(page).not.toHaveURL(/sessionType.*batch/);

        await test.step('the batch card opens the launcher in batch mode', async () => {
          await page.goBack();
          await boardItem(page, 'Start Batch Session')
            .getByRole('button', { name: 'Start Session' })
            .click({ timeout: CARD_TIMEOUT });
          await expect(page).toHaveURL(/\/session\/start/);
          await expect(page).toHaveURL(/sessionType.*batch|batch.*sessionType/);
        });
      });

      test('Admin can open the Create Deployment modal from the "Start Deployment" card', async ({
        page,
      }) => {
        const startPage = new StartPage(page);
        // FR-3112: the card renders only with the `enableModelFolders` System Setting on.
        await skipUnlessWebUISetting(
          page,
          'enableModelFolders',
          'Start Deployment card requires the `enableModelFolders` System Setting',
        );

        const card = startPage.getDeploymentCard();
        await expect(card).toBeVisible({ timeout: CARD_TIMEOUT });
        await startPage.getCreateDeploymentButton(card).click();

        await expect(
          page.getByRole('dialog').filter({ hasText: 'Create Deployment' }),
        ).toBeVisible();
        await expect(page).not.toHaveURL(/\/deployments/);
      });
    });

    test.describe('Start From URL Modal', () => {
      test('Admin can open the "Start From URL" modal and switch between its tabs', async ({
        page,
        request,
      }) => {
        await loginAsAdmin(page, request, { path: 'dashboard' });
        await boardItem(page, 'Start From URL')
          .getByRole('button', { name: 'Start Now' })
          .click({ timeout: CARD_TIMEOUT });

        const modal = page
          .getByRole('dialog')
          .filter({ hasText: 'Start From URL' });
        await expect(modal).toBeVisible();

        // `BAITabList` renders plain `<button>`s in `nav[aria-label="Tabs"]`;
        // the active one carries `aria-current="true"`.
        const tabs = modal.getByRole('navigation', { name: 'Tabs' });
        const notebookTab = tabs.getByRole('button', {
          name: /Import Notebook/i,
        });
        const githubTab = tabs.getByRole('button', {
          name: /Import GitHub Repository/i,
        });
        const gitlabTab = tabs.getByRole('button', {
          name: /Import GitLab Repository/i,
        });
        await expect(notebookTab).toBeVisible();
        await expect(githubTab).toBeVisible();
        await expect(gitlabTab).toBeVisible();
        await expect(notebookTab).toHaveAttribute('aria-current', 'true');

        await test.step('switch between the tabs', async () => {
          await githubTab.click();
          await expect(githubTab).toHaveAttribute('aria-current', 'true');
          await gitlabTab.click();
          await expect(gitlabTab).toHaveAttribute('aria-current', 'true');
          await notebookTab.click();
          await expect(notebookTab).toHaveAttribute('aria-current', 'true');
        });

        await modal.getByRole('button', { name: 'close' }).click();
        await expect(modal).not.toBeVisible();
      });

      test('Admin can open the Start From URL modal pre-filled via query parameters', async ({
        page,
        request,
      }) => {
        // The legacy /start link redirects to the dashboard, which opens the modal.
        const notebookUrl =
          'https://github.com/example/repo/blob/main/notebook.ipynb';
        const data = JSON.stringify({ url: notebookUrl });
        await loginAsAdmin(page, request, {
          path: `start?type=url&data=${encodeURIComponent(data)}`,
        });

        // Opened from the query on first render, so it can lag the navigation.
        const modal = page.getByRole('dialog', { name: 'Start From URL' });
        await expect(modal).toBeVisible({ timeout: 20000 });

        const tabs = modal.getByRole('navigation', { name: 'Tabs' });
        await expect(
          tabs.getByRole('button', { name: /Import Notebook/i }),
        ).toHaveAttribute('aria-current', 'true');
        await expect(modal.getByRole('textbox').first()).toHaveValue(
          notebookUrl,
        );
        await expect(page).toHaveURL(/\/dashboard(?!\?type)/);

        await modal.getByRole('button', { name: 'close' }).click();
      });
    });
  },
);
