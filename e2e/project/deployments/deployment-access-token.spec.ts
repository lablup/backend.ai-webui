// spec: e2e/.agent-output/test-plan-e2e-coverage-gaps.md
//
// The Access Token issuance path: "Create Access Token" enabling once a
// revision is attached, the modal's contents, and issuing a real token (the
// "Token" result dialog), plus the paged token list on a mocked list query.
// Folders and deployments are prepared and removed through the API.
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import {
  createAdminApiContext,
  deleteDeploymentViaApi,
} from '../../utils/admin-api';
import {
  createDeploymentShellViaApi,
  createModelFolderWithFixturesViaApi,
  deleteDeploymentsAndPurgeFolders,
  uniqueSuffix,
} from '../../utils/api/project-deployments';
import {
  cleanupDeploymentFixtures,
  ensureDeploymentPreset,
  openDeploymentTab,
  selectRevisionModalOption,
} from '../../utils/deployment-fixtures';
import { loginAsAdmin } from '../../utils/test-util';
import { test, expect, Page } from '@playwright/test';

/** Adds a revision from `presetName` + `folderName`, applied immediately. */
async function addPresetRevision(
  page: Page,
  presetName: string,
  folderName: string,
): Promise<void> {
  // `BAITabList` renders a `nav[aria-label="Tabs"]` of plain buttons.
  await page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Add Revision' })
    .click();
  const dialog = page.getByRole('dialog', { name: /Add Revision/ });
  await expect(dialog).toBeVisible({ timeout: 20000 });
  // The modal reopens in the mode the account used last.
  await dialog.getByRole('radio', { name: 'Preset Mode' }).click();
  await expect(
    dialog.getByRole('radio', { name: 'Preset Mode' }),
  ).toBeChecked();

  await selectRevisionModalOption(page, 'Model Folder', folderName);
  await selectRevisionModalOption(page, 'Preset', presetName);

  await expect(
    dialog.getByRole('checkbox', { name: 'Apply immediately after adding' }),
  ).toBeChecked();
  await dialog.getByRole('button', { name: 'Add Revision' }).click();
  await expect(dialog).toBeHidden({ timeout: 20000 });

  // Adding a revision auto-opens "Revision Detail"; close it so it does not
  // block (or ambiguously match) the next interaction.
  const revisionDetailDialog = page.getByRole('dialog', {
    name: 'Revision Detail',
  });
  await expect(revisionDetailDialog).toBeVisible({ timeout: 10000 });
  await revisionDetailDialog.getByRole('button', { name: 'Close' }).click();
  await expect(revisionDetailDialog).toBeHidden({ timeout: 10000 });
}

test.describe(
  'Deployment Access Token Modal',
  { tag: ['@regression', '@serving', '@functional'] },
  () => {
    let deploymentId: string | undefined;
    let folderName: string | undefined;
    let presetId: string | undefined;

    test.afterEach(async ({ page }) => {
      // Deployment first: its revision references the folder and the preset.
      const api = await createAdminApiContext();
      try {
        await deleteDeploymentsAndPurgeFolders(
          api,
          deploymentId ? [deploymentId] : [],
          folderName ? [folderName] : [],
        );
      } finally {
        await api.dispose();
      }
      if (presetId) await cleanupDeploymentFixtures(page, { presetId });
      deploymentId = folderName = presetId = undefined;
    });

    test(
      'Admin can issue an access token after adding a revision to a deployment',
      { tag: ['@critical', '@requires-manager-v26.4'] },
      async ({ page, request }) => {
        const suffix = uniqueSuffix();
        const api = await createAdminApiContext();
        try {
          folderName = `e2e-dfx-fld-${suffix}`;
          await createModelFolderWithFixturesViaApi(api, folderName);
          deploymentId = await createDeploymentShellViaApi(
            api,
            `e2e-token-${suffix}`,
          );
        } finally {
          await api.dispose();
        }
        await loginAsAdmin(page, request, {
          path: `deployments/${deploymentId}?tab=access-tokens`,
        });
        const createAccessTokenButton = page.getByRole('button', {
          name: 'Create Access Token',
        });
        await expect(createAccessTokenButton).toBeDisabled({ timeout: 20000 });
        // Reuses a compatible hand-seeded preset, or creates an `e2e-dfx-*` one.
        const preset = await ensureDeploymentPreset(page);
        presetId = preset.presetId;

        await openDeploymentTab(page, 'Revision');
        await addPresetRevision(page, preset.presetName, folderName);
        await openDeploymentTab(page, 'Access Tokens');

        await expect(createAccessTokenButton).toBeEnabled({ timeout: 30000 });
        // A neighbouring card cell can sit over the button and intercept a
        // pointer click, so the click is dispatched on the button itself.
        await createAccessTokenButton.dispatchEvent('click');

        const createTokenDialog = page.getByRole('dialog', {
          name: 'Create Access Token',
        });
        await expect(createTokenDialog).toBeVisible({ timeout: 10000 });
        const expirationCombobox = createTokenDialog.getByRole('combobox', {
          name: 'Expiration',
        });
        await expect(expirationCombobox).toBeVisible();
        // A second "7 Days" text sits elsewhere in the dialog; read the combobox.
        await expect(expirationCombobox).toHaveText('7 Days');
        await expect(
          createTokenDialog.getByRole('button', { name: 'Cancel' }),
        ).toBeVisible();
        await createTokenDialog
          .getByRole('button', { name: 'Create Access Token' })
          .click();

        // `exact` keeps the closing "Create Access Token" dialog out of the match.
        const tokenDialog = page.getByRole('dialog', {
          name: 'Token',
          exact: true,
        });
        await expect(tokenDialog).toBeVisible({ timeout: 10000 });
        await expect(
          tokenDialog.getByText('Access token has been created.'),
        ).toBeVisible();
        await expect(tokenDialog.getByText(/^Expiration:/)).toBeVisible();
        await tokenDialog.getByRole('button', { name: 'Close' }).click();
        await expect(tokenDialog).toBeHidden({ timeout: 10000 });
        // The token row is not asserted: the list does not refresh reliably
        // while the replica is still being scheduled.
      },
    );
  },
);

// A deployment only issues real tokens once a revision gives it an endpoint,
// and the revision path depends on folder provisioning, so the token list is
// mocked onto a real deployment shell. The handler honours `limit`/`offset`
// like the manager does, which is what the FR-4060 regression broke.
const MOCK_TOKEN_TOTAL = 13;
const mockTokenValue = (index: number) =>
  `e2e-mock-token-${String(index + 1).padStart(2, '0')}`;

test.describe(
  'Deployment Access Tokens - Pagination',
  { tag: ['@regression', '@serving', '@functional'] },
  () => {
    let deploymentId: string | undefined;

    test.afterEach(async () => {
      if (!deploymentId) return;
      const api = await createAdminApiContext();
      try {
        await deleteDeploymentViaApi(api, deploymentId);
      } finally {
        await api.dispose();
      }
      deploymentId = undefined;
    });

    test('Admin can page through more than 10 access tokens on a deployment', async ({
      page,
      request,
    }) => {
      const api = await createAdminApiContext();
      try {
        deploymentId = await createDeploymentShellViaApi(
          api,
          `e2e-token-page-${uniqueSuffix()}`,
        );
      } finally {
        await api.dispose();
      }
      const requestedPages: Array<{ limit: unknown; offset: unknown }> = [];
      await setupGraphQLMocks(page, {
        DeploymentAccessTokensCardListQuery: (variables) => {
          const limit = Number(variables.limit);
          const offset = Number(variables.offset);
          requestedPages.push({
            limit: variables.limit,
            offset: variables.offset,
          });
          const now = Date.now();
          const edges = Array.from({ length: MOCK_TOKEN_TOTAL }, (_, i) => ({
            node: {
              id: Buffer.from(
                `AccessToken:00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
              ).toString('base64'),
              fieldId: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
              token: mockTokenValue(i),
              createdAt: new Date(now - i * 60_000).toISOString(),
              expiresAt: new Date(now + 7 * 86_400_000).toISOString(),
            },
          })).slice(offset, offset + limit);
          return {
            deployment: {
              id: variables.deploymentId,
              accessTokens: { count: MOCK_TOKEN_TOTAL, edges },
            },
          };
        },
      });
      await loginAsAdmin(page, request, {
        path: `deployments/${deploymentId}?tab=access-tokens`,
      });

      const card = page.locator('.bai-card').filter({
        has: page.getByRole('button', { name: 'Create Access Token' }),
      });
      const tokenRows = card
        .getByRole('row')
        .filter({ hasText: /e2e-mock-token-\d{2}/ });
      const pagination = card.getByRole('navigation', { name: 'Pagination' });

      // Page 1: the first 10 tokens, with the total from the connection count.
      await expect(tokenRows).toHaveCount(10, { timeout: 20000 });
      await expect(card.getByText('1 - 10 of 13 items')).toBeVisible();
      await expect(
        card.getByRole('row').filter({ hasText: mockTokenValue(0) }),
      ).toBeVisible();
      await expect(
        card.getByRole('row').filter({ hasText: mockTokenValue(10) }),
      ).toHaveCount(0);
      expect(requestedPages[0]).toEqual({ limit: 10, offset: 0 });

      // Page 2: the remaining 3 tokens, fetched with the next offset.
      await pagination.getByRole('button', { name: 'Go to page 2' }).click();
      await expect(pagination.locator('[aria-current="page"]')).toHaveText('2');
      await expect(tokenRows).toHaveCount(3, { timeout: 20000 });
      await expect(card.getByText('11 - 13 of 13 items')).toBeVisible();
      for (const index of [10, 11, 12]) {
        await expect(
          card.getByRole('row').filter({ hasText: mockTokenValue(index) }),
        ).toBeVisible();
      }
      expect(requestedPages).toContainEqual({ limit: 10, offset: 10 });
    });
  },
);
