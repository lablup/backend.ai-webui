// Scenario tests of the Maintenance feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { adminPartOnly } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect } from '@playwright/test';

async function readNamespaces() {
  const { adminContainerRegistryNamespaces } = await apiGql<{
    adminContainerRegistryNamespaces: {
      items: { entityId: string; registry: { type: string } }[];
    };
  }>(
    `{ adminContainerRegistryNamespaces(limit: 100) {
         items { entityId registry { type } }
       } }`,
  );
  return adminContainerRegistryNamespaces.items;
}

async function imagesOf(namespaceIds: string[]) {
  const { adminImages } = await apiGql<{
    adminImages: { items: { entityId: string; name: string }[] };
  }>(
    `query ($filter: AdminImageFilter) {
       adminImages(filter: $filter, limit: 100, orderBy: [{ name: ASC }]) {
         items { entityId name }
       }
     }`,
    { filter: { namespaceId: { in: namespaceIds } } },
  );
  return adminImages.items;
}

test.describe('Maintenance scenarios', { tag: ['@maintenance'] }, () => {
  test(
    'Admin can rescan images and view the items that failed',
    {
      tag: ['@scenario', '@sc:maintenance.rescan-images'],
      annotation: [{ type: 'route', description: '/admin/maintenance' }],
    },
    async ({ page, request }) => {
      adminPartOnly();
      await suppressAdminViewSwitchTour(page);
      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/maintenance');
      // The button reads every namespace again, from its registry. The server
      // refuses that for a `local` one, so no image row changes there.
      const namespaces = await readNamespaces();
      test.skip(
        namespaces.some((item) => item.registry.type !== 'local'),
        'the button would rescan a registry outside the cluster',
      );
      const localIds = namespaces.map((item) => item.entityId);
      const before = await imagesOf(localIds);
      const refused: string[] = [];
      page.on('response', async (response) => {
        const body = response.request().postData();
        if (!body?.includes('MaintenanceSettingListScanNamespaceMutation')) {
          return;
        }
        const { errors } = await response.json();
        if (errors) refused.push(JSON.parse(body).variables.id);
      });

      await page.getByRole('button', { name: 'Rescan Images' }).click();

      await expect(
        page.getByText(/Rescanning finished\. \d+ of \d+ namespaces failed/),
      ).toBeVisible();
      expect(refused).toEqual(expect.arrayContaining(localIds));
      expect(await imagesOf(localIds)).toEqual(before);
    },
  );
});
