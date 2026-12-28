// Scenario tests of the Maintenance feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { adminPartOnly } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect } from '@playwright/test';

async function imagesAndNamespaces() {
  const data = await apiGql<{
    adminImages: { items: { entityId: string; name: string }[] };
    adminContainerRegistryNamespaces: {
      totalCount: number;
      items: { registry: { type: string } }[];
    };
  }>(
    `{ adminImages(limit: 100, orderBy: [{ name: ASC }]) {
         items { entityId name }
       }
       adminContainerRegistryNamespaces(limit: 100) {
         totalCount items { registry { type } }
       } }`,
  );
  return {
    images: data.adminImages.items,
    namespaces: data.adminContainerRegistryNamespaces,
  };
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
      const before = await imagesAndNamespaces();
      // The server refuses to scan a `local` registry, so every namespace of a
      // cluster with only that kind fails and no image row can change.
      expect(before.namespaces.items.map((item) => item.registry.type)).toEqual(
        before.namespaces.items.map(() => 'local'),
      );
      const total = before.namespaces.totalCount;

      await suppressAdminViewSwitchTour(page);
      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/maintenance');
      await page.getByRole('button', { name: 'Rescan Images' }).click();

      await expect(
        page.getByText(
          `Rescanning finished. ${total} of ${total} namespaces failed`,
        ),
      ).toBeVisible();
      expect((await imagesAndNamespaces()).images).toEqual(before.images);
    },
  );
});
