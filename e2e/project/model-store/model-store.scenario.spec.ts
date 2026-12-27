// Scenario tests of the Model store feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect as baseExpect } from '@playwright/test';

// The pages read the server after they open, which takes more than the
// default 5 seconds when the stack is busy.
const expect = baseExpect.configure({ timeout: 30_000 });

test.describe('Model store scenarios', { tag: ['@model-store'] }, () => {
  test(
    'A user can search for a model',
    {
      tag: ['@scenario', '@sc:model-store.search', '@mock'],
      annotation: [
        { type: 'route', description: '/project/:projectName/model-store' },
      ],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      // Only a model store project holds model cards, the stack has none and
      // the v2 API creates none of that type: the project and its cards are
      // mocked, and the mock searches them by the name filter the page sends.
      const [wanted, other] = ['e2e-model-wanted', 'e2e-model-other'];
      const now = new Date().toISOString();
      const cards = [wanted, other].map((name, index) => ({
        __typename: 'ModelCard',
        id: `TW9kZWxDYXJkOm1vY2st${index}`,
        entityId: `00000000-0000-4000-8000-00000000000${index}`,
        name,
        title: null,
        task: null,
        author: null,
        createdAt: now,
        updatedAt: now,
        availablePresets: { totalCount: 0 },
      }));
      await page.route('**/api/admin/gql', async (route) => {
        const body = route.request().postDataJSON();
        if (body?.query?.includes('query useModelStoreProjectQuery(')) {
          const id = '00000000-0000-4000-8000-000000000009';
          return route.fulfill({
            json: {
              data: {
                scopedProjects: {
                  items: [{ id, entityId: id, name: 'model-store' }],
                },
              },
            },
          });
        }
        if (body?.query?.includes('query ModelStoreListPageV2Query(')) {
          const sent = JSON.stringify(body.variables.filter ?? {});
          const items = cards.filter(
            (card) => !sent.includes('"name"') || sent.includes(card.name),
          );
          return route.fulfill({
            json: {
              data: {
                scopedModelCards: { totalCount: items.length, items },
              },
            },
          });
        }
        return route.continue();
      });

      await navigateTo(page, 'project/default/model-store');
      const card = (name: string) => page.getByText(name, { exact: true });
      await expect(card(wanted)).toBeVisible({ timeout: 20_000 });
      await expect(card(other)).toBeVisible();

      const search = page
        .getByRole('main')
        .locator('.bai-power-search')
        .getByRole('combobox');
      await search.click();
      await page
        .getByRole('option', { name: 'Model Name', exact: true })
        .click();
      await page
        .getByRole('textbox', { name: 'Value', exact: true })
        .fill(wanted);
      await page.getByRole('button', { name: 'Apply', exact: true }).click();

      await expect(card(other)).toBeHidden();
      // The card that is left marks the searched text in its name.
      await expect(
        page.locator('.uic-text-highlighter__match', { hasText: wanted }),
      ).toBeVisible();
    },
  );

  test.fixme(
    'A user can read the description on a model card',
    {
      tag: ['@scenario', '@sc:model-store.view-detail'],
      annotation: [
        { type: 'route', description: '/project/:projectName/model-store' },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no model card.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can deploy directly from a model card',
    {
      tag: ['@scenario', '@sc:model-store.deploy'],
      annotation: [
        { type: 'route', description: '/project/:projectName/model-store' },
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no model card.',
        },
      ],
    },
    async () => {},
  );
});
