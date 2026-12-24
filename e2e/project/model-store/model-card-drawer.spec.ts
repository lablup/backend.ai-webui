// FR-2503: E2E tests for Model Card Drawer and Deploy UX
import {
  MOCK_DEPLOYMENT_ID,
  availablePresetSelectMocks,
  modelCardDeployModalMutationMock,
  modelCardDeployModalQueryMock,
  modelCardDeployModalQuerySingleRGMock,
  modelStoreListWithMultiPresetsMock,
  modelStoreListWithNoPresetsMock,
  modelStoreListWithSinglePresetMock,
  modelCardDrawerQueryWithMultiPresetsMock,
  modelCardDrawerQueryWithNoPresetsMock,
  modelCardDrawerQueryWithSinglePresetMock,
} from '../../mocks/serving/model-store-mock';
import { setupGraphQLMocks } from '../../mocks/session/graphql-interceptor';
import { loginAsAdmin } from '../../utils/test-util';
import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// Shared helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Intercepts the REST endpoints used by `useProjectResourceGroups` so tests
 * can control which resource groups appear in the Deploy modal selector.
 * The hook calls `/scaling-groups?group=...` and `/folders/_/hosts` via the
 * Backend.AI client and is shared by `BAIProjectResourceGroupSelect`.
 */
async function setupResourceGroupsRestMock(
  page: any,
  resourceGroupNames: ReadonlyArray<string>,
) {
  await page.route('**/func/scaling-groups**', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        scaling_groups: resourceGroupNames.map((name) => ({ name })),
      }),
    });
  });
  await page.route('**/func/folders/_/hosts', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        allowed: [],
        default: '',
        volume_info: {},
      }),
    });
  });
}

/** Installs the REST and GraphQL mocks, then signs in straight into the Model Store. */
async function setupModelStorePage(
  page: Page,
  request: APIRequestContext,
  mocks: Record<string, (vars: Record<string, any>) => Record<string, any>>,
  resourceGroupNames: ReadonlyArray<string> = ['default'],
) {
  // The Deploy modal reads resource groups from REST, not GraphQL.
  await setupResourceGroupsRestMock(page, resourceGroupNames);
  await setupGraphQLMocks(page, mocks);
  await loginAsAdmin(page, request, { path: 'model-store' });
}

/**
 * Open the ModelCardDrawer by clicking on a model card with the given title.
 *
 * The drawer uses `useDeferredValue(open)` to delay its ModelCardDrawerQuery
 * fetch until after the opening animation commits. During the deferred phase
 * the drawer renders in a loading skeleton state and its title is empty, so
 * the dialog's accessible name does not yet contain `cardTitle`. We therefore
 * first wait for any drawer panel to open, then wait (with an extended timeout)
 * for the title text to appear inside it — at which point the deferred fetch
 * has resolved and the mock data has been injected into the Relay store.
 */
async function openModelCardDrawer(page: any, cardTitle: string) {
  await page.getByText(cardTitle).first().click();
  // Wait for the drawer panel to open (any dialog role becomes visible)
  await expect(page.getByRole('dialog').first()).toBeVisible();
  // Wait for the card title text to load inside the drawer (deferred fetch)
  // Uses a 15s timeout to account for React's deferred scheduling + Relay
  // store-and-network round trip through the mock interceptor.
  await expect(
    page.getByRole('dialog').filter({ hasText: cardTitle }),
  ).toBeVisible({ timeout: 15000 });
}

/** Opens the drawer of `cardTitle`, clicks its Deploy button and returns the deploy modal. */
async function openDeployModal(page: Page, cardTitle: string) {
  await openModelCardDrawer(page, cardTitle);
  const drawerDeployButton = page
    .getByRole('dialog', { name: new RegExp(cardTitle) })
    .getByRole('button', { name: 'Deploy' });
  await expect(drawerDeployButton).toBeEnabled();
  await drawerDeployButton.click();
  const deployModal = page.getByRole('dialog', {
    name: 'Create New Deployment with Preset',
  });
  await expect(deployModal).toBeVisible();
  return deployModal;
}

// ─────────────────────────────────────────────────────────────────────────────
// Group A: Model Card List → Drawer
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Model Card Drawer',
  { tag: ['@model-store', '@functional', '@regression'] },
  () => {
    test('admin can open a model card drawer, read its details and close it', async ({
      page,
      request,
    }) => {
      await setupModelStorePage(page, request, {
        ModelStoreListPageV2Query: modelStoreListWithMultiPresetsMock(),
        // The drawer content comes from its own ModelCardDrawerQuery.
        ModelCardDrawerQuery: modelCardDrawerQueryWithMultiPresetsMock(),
        ModelCardDeployModalQuery: modelCardDeployModalQueryMock(),
        ModelCardDeployModalMutation: modelCardDeployModalMutationMock(),
      });
      const drawer = page.getByRole('dialog', { name: /Mock LLM Model/ });

      await test.step('clicking a card opens its drawer with the title and Deploy', async () => {
        await expect(page.getByText('Mock LLM Model').first()).toBeVisible({
          timeout: 15000,
        });
        await openModelCardDrawer(page, 'Mock LLM Model');
        await expect(drawer.getByText('Mock LLM Model').first()).toBeVisible();
        await expect(
          drawer.getByRole('button', { name: 'Deploy' }),
        ).toBeVisible();
      });

      await test.step('the drawer shows the description', async () => {
        await expect(
          page.getByText('A mock large language model for testing.'),
        ).toBeVisible();
      });

      await test.step('the drawer shows task, category, label and license tags', async () => {
        await expect(drawer.getByText('text-generation')).toBeVisible();
        await expect(drawer.getByText('nlp')).toBeVisible();
        await expect(drawer.getByText('llm', { exact: true })).toBeVisible();
        await expect(drawer.getByText('mock', { exact: true })).toBeVisible();
        await expect(drawer.getByText('Apache-2.0')).toBeVisible();
      });

      await test.step('the drawer shows the metadata table', async () => {
        await expect(drawer.getByText('Author')).toBeVisible();
        await expect(drawer.getByText('MockOrg')).toBeVisible();
        await expect(drawer.getByText('Architecture')).toBeVisible();
        await expect(
          drawer.getByText('transformer', { exact: true }),
        ).toBeVisible();
        await expect(drawer.getByText('Framework')).toBeVisible();
        await expect(drawer.getByText('pytorch')).toBeVisible();
        await expect(drawer.getByText('transformers')).toBeVisible();
        await expect(drawer.getByText('Version')).toBeVisible();
        await expect(drawer.getByText('1.0')).toBeVisible();
        await expect(drawer.getByText('Created')).toBeVisible();
        await expect(drawer.getByText('Last Modified')).toBeVisible();
        // "Last Modified" shows "-" since updatedAt is null
        await expect(drawer.getByText('-', { exact: true })).toBeVisible();
        await expect(drawer.getByText('Model Folder')).toBeVisible();
        await expect(drawer.getByText('mock-model-store-folder')).toBeVisible();
        await expect(drawer.getByText('Min Resource')).toBeVisible();
      });

      await test.step('the drawer renders the README as markdown', async () => {
        await expect(drawer.getByText('README.md')).toBeVisible();
        // Level 1: the drawer's own title is also a heading with this name.
        await expect(
          drawer.getByRole('heading', { name: 'Mock LLM Model', level: 1 }),
        ).toBeVisible();
        await expect(
          drawer.getByText('A mock model for E2E testing.'),
        ).toBeVisible();
      });

      await test.step('the Close button closes the drawer', async () => {
        await drawer.getByRole('button', { name: 'Close' }).click();
        await expect(drawer).not.toBeVisible();
      });
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// Group B: Drawer — No Presets State
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Model Card Drawer — No Presets',
  { tag: ['@model-store', '@functional', '@regression'] },
  () => {
    test('admin cannot deploy a model card without presets and sees why in the deploy modal', async ({
      page,
      request,
    }) => {
      await setupModelStorePage(page, request, {
        ModelStoreListPageV2Query: modelStoreListWithNoPresetsMock(),
        ModelCardDrawerQuery: modelCardDrawerQueryWithNoPresetsMock(),
      });
      // The drawer's Deploy stays enabled; the modal explains the empty state.
      const deployModal = await openDeployModal(page, 'Mock No-Preset Model');

      await expect(
        deployModal
          .getByRole('status')
          .filter({ hasText: 'No deployment presets available.' }),
      ).toBeVisible();
      await expect(
        deployModal.getByRole('combobox', { name: 'Preset', exact: true }),
      ).toBeDisabled();
      await expect(
        deployModal.getByRole('button', { name: /^Resource Group/ }),
      ).toBeDisabled();
      await expect(
        deployModal.getByRole('button', { name: 'Deploy', exact: true }),
      ).toBeDisabled();
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// Group C: Drawer → Deploy Modal (Multiple Presets, Multiple Resource Groups)
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Model Card Deploy Modal — Multiple Presets',
  { tag: ['@model-store', '@deploy', '@functional', '@regression'] },
  () => {
    let deployMutationVariables: Array<Record<string, any>> = [];

    test.beforeEach(async ({ page, request }) => {
      deployMutationVariables = [];
      await setupModelStorePage(
        page,
        request,
        {
          ModelStoreListPageV2Query: modelStoreListWithMultiPresetsMock(),
          ModelCardDrawerQuery: modelCardDrawerQueryWithMultiPresetsMock(),
          ModelCardDeployModalQuery: modelCardDeployModalQueryMock(),
          ModelCardDeployModalMutation: (vars) => {
            deployMutationVariables.push(vars);
            return modelCardDeployModalMutationMock()();
          },
          ...availablePresetSelectMocks(),
        },
        ['default', 'gpu-cluster'],
      );
    });

    test('admin can deploy with the default preset and resource group and lands on the deployment page', async ({
      page,
    }) => {
      const deployModal = await openDeployModal(page, 'Mock LLM Model');
      const modalDeployButton = deployModal.getByRole('button', {
        name: 'Deploy',
        exact: true,
      });
      await expect(modalDeployButton).toBeEnabled();
      await modalDeployButton.click();
      // FR-2664 renamed the URL from /serving/:id to /deployments/:id
      await page.waitForURL(`**/deployments/${MOCK_DEPLOYMENT_ID}`);
      expect(page.url()).toContain(`/deployments/${MOCK_DEPLOYMENT_ID}`);
    });

    test('admin can pick another preset in the deploy modal and deploy with it', async ({
      page,
    }) => {
      const deployModal = await openDeployModal(page, 'Mock LLM Model');
      const presetSelect = deployModal.getByRole('combobox', {
        name: 'Preset',
        exact: true,
      });
      const presetPopup = page.getByRole('dialog', {
        name: 'Preset',
        exact: true,
      });

      await test.step('the first preset is selected and both presets are offered', async () => {
        await expect(presetSelect).toContainText('gpu-small');
        await presetSelect.click();
        await expect(presetPopup).toBeVisible();
        await expect(
          presetPopup.getByRole('option', { name: /gpu-small/ }),
        ).toBeVisible();
        await expect(
          presetPopup.getByRole('option', { name: /gpu-medium/ }),
        ).toBeVisible();
      });

      await test.step('deploying sends the newly selected preset', async () => {
        await presetPopup.getByRole('option', { name: /gpu-medium/ }).click();
        await expect(presetPopup).toBeHidden();
        await expect(presetSelect).toContainText('gpu-medium');
        const modalDeployButton = deployModal.getByRole('button', {
          name: 'Deploy',
          exact: true,
        });
        await expect(modalDeployButton).toBeEnabled();
        await modalDeployButton.click();
        await page.waitForURL(`**/deployments/${MOCK_DEPLOYMENT_ID}`);
        expect(deployMutationVariables.at(-1)?.input?.revisionPresetId).toBe(
          'preset-uuid-012',
        );
      });
    });

    test('admin can pick a resource group and close the deploy modal without deploying', async ({
      page,
    }) => {
      const drawer = page.getByRole('dialog', { name: /Mock LLM Model/ });
      let deployModal = await openDeployModal(page, 'Mock LLM Model');

      await test.step('both resource groups are offered and one can be picked', async () => {
        // An Astryx Selector: a button named after its label, plus a listbox.
        const resourceGroupSelect = deployModal.getByRole('button', {
          name: /^Resource Group/,
        });
        await resourceGroupSelect.click();
        const listbox = page.getByRole('listbox');
        await expect(
          listbox.getByRole('option', { name: 'default', exact: true }),
        ).toBeVisible();
        await listbox
          .getByRole('option', { name: 'gpu-cluster', exact: true })
          .click();
        await expect(resourceGroupSelect).toContainText('gpu-cluster');
        await expect(
          deployModal.getByRole('button', { name: 'Deploy', exact: true }),
        ).toBeEnabled();
      });

      await test.step('Cancel closes the modal and keeps the drawer', async () => {
        await deployModal.getByRole('button', { name: 'Cancel' }).click();
        await expect(deployModal).not.toBeVisible();
        await expect(drawer).toBeVisible();
      });

      await test.step('the X button closes the modal and keeps the drawer', async () => {
        await drawer.getByRole('button', { name: 'Deploy' }).click();
        deployModal = page.getByRole('dialog', {
          name: 'Create New Deployment with Preset',
        });
        await expect(deployModal).toBeVisible();
        await deployModal.getByRole('button', { name: 'Close' }).click();
        await expect(deployModal).not.toBeVisible();
        await expect(drawer).toBeVisible();
      });
      expect(deployMutationVariables).toHaveLength(0);
    });
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// Group D: Auto-Deploy (Single Preset + Single Resource Group)
// ─────────────────────────────────────────────────────────────────────────────

test.describe(
  'Model Card Deploy — Auto Deploy',
  { tag: ['@model-store', '@deploy', '@functional', '@regression'] },
  () => {
    test('admin can auto-deploy when single preset and resource group available', async ({
      page,
      request,
    }) => {
      await setupModelStorePage(page, request, {
        ModelStoreListPageV2Query: modelStoreListWithSinglePresetMock(),
        // ModelCardDrawer fires ModelCardDrawerQuery for drawer content.
        ModelCardDrawerQuery: modelCardDrawerQueryWithSinglePresetMock(),
        ModelCardDeployModalQuery: modelCardDeployModalQuerySingleRGMock(),
        ModelCardDeployModalMutation: modelCardDeployModalMutationMock(),
      });

      // Click the "Mock Single-Preset Model" card to open the drawer
      await openModelCardDrawer(page, 'Mock Single-Preset Model');

      // Verify the Deploy button is enabled (1 preset is available)
      const drawerDeployButton = page
        .getByRole('dialog', { name: /Mock Single-Preset Model/ })
        .getByRole('button', { name: 'Deploy' });
      await expect(drawerDeployButton).toBeEnabled();

      // Click the Deploy button in the drawer — triggers auto-deploy
      await drawerDeployButton.click();

      // Wait for navigation to /deployments/:deploymentId
      // (FR-2664 renamed the URL from /serving/:id to /deployments/:id;
      //  auto-deploy fires the mutation immediately without showing selection UI)
      await page.waitForURL(`**/deployments/${MOCK_DEPLOYMENT_ID}`);
      expect(page.url()).toContain(`/deployments/${MOCK_DEPLOYMENT_ID}`);
    });
  },
);
