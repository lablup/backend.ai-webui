// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 3. Create Model Card
import { createAdminApiContext } from '../../../utils/admin-api';
import {
  createModelStoreFolderViaApi,
  deleteModelCardsByNameViaApi,
} from '../../../utils/api/admin-deployments';
import { AdminModelCardPage } from '../../../utils/classes/AdminModelCardPage';
import { loginAsAdmin } from '../../../utils/test-util';
import { getFormItemControlByLabel } from '../../../utils/test-util-antd';
import { test, expect, type Page } from '@playwright/test';

const OPTIONAL_TEXT_FIELDS = [
  'Author',
  'Title',
  'Model Version',
  'Description',
  'Task',
  'Category',
  'Architecture',
  'License',
  'README.md',
] as const;

// Waits on the mutation itself so a server error surfaces as such.
async function submitCreateAndExpectSuccess(
  page: Page,
  adminModelCardPage: AdminModelCardPage,
) {
  const createResponsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/admin/gql') &&
      (response.request().postData() ?? '').includes(
        'AdminModelCardSettingModalCreateMutation',
      ),
    { timeout: 30000 },
  );
  await adminModelCardPage.getCreateModalSubmitButton().click();
  const createResponse = await createResponsePromise;
  expect(createResponse.ok()).toBe(true);
  expect((await createResponse.json()).errors).toBeUndefined();
  await expect(
    adminModelCardPage
      .getToastRegion()
      .getByText('Model card has been created.'),
  ).toBeVisible({ timeout: 15000 });
  await expect(adminModelCardPage.getCreateModal()).toBeHidden({
    timeout: 30000,
  });
}

test.describe(
  'Admin Model Card Management - Create',
  { tag: ['@admin-model-card', '@admin', '@crud'] },
  () => {
    let cardsToClean: string[] = [];
    let foldersToClean: string[] = [];

    test.beforeEach(async ({ page, request }) => {
      cardsToClean = [];
      foldersToClean = [];
      await loginAsAdmin(page, request, { defer: true });
    });

    test.afterEach(async () => {
      await deleteModelCardsByNameViaApi(cardsToClean, foldersToClean);
    });

    // 3.2 — the only spec that creates a folder through the modal's "+".
    test('Superadmin can create a model card with only required fields', async ({
      page,
    }) => {
      test.setTimeout(150000);
      const adminModelCardPage = new AdminModelCardPage(page);
      const timestamp = Date.now();
      const cardName = `e2e-test-required-only-${timestamp}`;
      const folderName = `e2e-test-required-only-folder-${timestamp}`;
      cardsToClean = [cardName];
      foldersToClean = [folderName];

      await adminModelCardPage.goto();
      await adminModelCardPage.getCreateModelCardButton().click();
      await adminModelCardPage.fillCreateModal({
        name: cardName,
        createNewFolderName: folderName,
        accessLevel: 'Private',
      });
      await submitCreateAndExpectSuccess(page, adminModelCardPage);
      await expect(adminModelCardPage.getRowByName(cardName)).toBeVisible({
        timeout: 10000,
      });
    });

    // 3.1, 3.3
    test('Superadmin can open the Create Model Card modal and create a model card with all fields populated', async ({
      page,
    }) => {
      test.setTimeout(150000);
      const adminModelCardPage = new AdminModelCardPage(page);
      const timestamp = Date.now();
      const cardName = `e2e-test-full-card-${timestamp}`;
      const folderName = `e2e-test-full-card-folder-${timestamp}`;
      cardsToClean = [cardName];
      foldersToClean = [folderName];
      const api = await createAdminApiContext();
      await Promise.all([
        createModelStoreFolderViaApi(api, folderName),
        adminModelCardPage.goto(),
      ]).finally(() => api.dispose());

      const modal = adminModelCardPage.getCreateModal();
      await test.step('the Create modal shows every field', async () => {
        await adminModelCardPage.getCreateModelCardButton().click();
        await expect(modal).toBeVisible();
        await expect(
          adminModelCardPage.getCreateModalNameInput(),
        ).toBeVisible();
        await expect(
          getFormItemControlByLabel(page, 'Model Storage Folder'),
        ).toBeVisible();
        for (const label of OPTIONAL_TEXT_FIELDS) {
          await expect(
            modal
              .locator('.uic-form-item')
              .filter({ hasText: label })
              .getByRole('textbox'),
          ).toBeVisible();
        }
        await expect(
          modal
            .locator('.uic-form-item')
            .filter({ hasText: 'Access Level' })
            .getByRole('combobox'),
        ).toBeVisible();
        await expect(
          adminModelCardPage.getCreateModalSubmitButton(),
        ).toBeVisible();
        await expect(
          adminModelCardPage.getCreateModalCancelButton(),
        ).toBeVisible();
      });

      await test.step('create with every field populated', async () => {
        await adminModelCardPage.fillCreateModal({
          name: cardName,
          vfolderTitle: folderName,
          author: 'Test Author',
          title: 'Test Model Title',
          modelVersion: '1.0.0',
          description: 'This is a test model description',
          task: 'text-generation',
          category: 'LLM',
          architecture: 'Transformer',
          license: 'Apache-2.0',
          readme: '# Test Model\nThis is a test model.',
          accessLevel: 'Public',
        });
        await submitCreateAndExpectSuccess(page, adminModelCardPage);
        const newRow = adminModelCardPage.getRowByName(cardName);
        await expect(newRow).toBeVisible({ timeout: 10000 });
        for (const value of [
          'Test Model Title',
          'LLM',
          'text-generation',
          'Public',
        ]) {
          await expect(newRow.getByRole('cell', { name: value })).toBeVisible();
        }
      });
    });

    // 3.4, 3.5, 3.7
    test('Superadmin cannot create a model card without a Name or a Model Storage Folder, and can cancel the modal', async ({
      page,
    }) => {
      const adminModelCardPage = new AdminModelCardPage(page);
      await adminModelCardPage.goto();
      const paginationInfo = adminModelCardPage.getPaginationInfo();
      const initialCountText = await paginationInfo.textContent();
      const modal = adminModelCardPage.getCreateModal();

      await test.step('both required fields report an error', async () => {
        await adminModelCardPage.getCreateModelCardButton().click();
        await expect(modal).toBeVisible();
        // The folder field must be out of Suspense to register its rule.
        await expect(
          adminModelCardPage.getCreateModalVFolderSelect(),
        ).toBeVisible({ timeout: 15000 });
        await adminModelCardPage.getCreateModalSubmitButton().click();
        await expect(modal.getByText('Name is required.')).toBeVisible();
        await expect(modal.getByText('VFolder is required.')).toBeVisible({
          timeout: 10000,
        });
        await expect(modal).toBeVisible();
      });

      await test.step('the missing folder alone still blocks the submit', async () => {
        const cancelledName = `test-cancelled-creation-${Date.now()}`;
        await adminModelCardPage.getCreateModalNameInput().fill(cancelledName);
        await expect(modal.getByText('Name is required.')).toBeHidden();
        await adminModelCardPage.getCreateModalSubmitButton().click();
        await expect(modal.getByText('VFolder is required.')).toBeVisible();
        await expect(modal.getByText('Name is required.')).toBeHidden();
        await expect(modal).toBeVisible();
      });

      await test.step('cancel without creating anything', async () => {
        const cancelledName = await adminModelCardPage
          .getCreateModalNameInput()
          .inputValue();
        await adminModelCardPage.getCreateModalCancelButton().click();
        await expect(modal).toBeHidden();
        await expect(paginationInfo).toHaveText(initialCountText!);
        await expect(
          page.getByRole('cell', { name: cancelledName, exact: true }),
        ).toBeHidden();
      });
    });
  },
);
