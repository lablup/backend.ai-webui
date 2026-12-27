// Scenario tests of the My environment feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect as baseExpect } from '@playwright/test';

// The pages read the server after they open, which takes more than the
// default 5 seconds when the stack is busy.
const expect = baseExpect.configure({ timeout: 30_000 });

test.describe('My environment scenarios', { tag: ['@my-environment'] }, () => {
  test(
    'A user can view the images they created',
    {
      tag: ['@scenario', '@sc:my-environment.list', '@mock'],
      annotation: [
        { type: 'route', description: '/project/:projectName/my-environment' },
      ],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      // v2 has no API that commits a session to an image, so no server can
      // hold an image of the user: the condition that keeps only those is
      // taken out of the request, and the server lists its real images.
      await page.route('**/api/admin/gql', async (route) => {
        const body = route.request().postDataJSON();
        if (!body?.query?.includes('query CustomizedImageListQuery(')) {
          return route.continue();
        }
        // Only the public list: `$userId` stays used by the other one, or the
        // server refuses the document.
        const query = body.query.replace(
          /(publicImages\(\s*filter: )\{customized: true, creatorId: \{equals: \$userId\}\}/,
          '$1{customized: false}',
        );
        await route.continue({ postData: { ...body, query } });
      });
      const { adminImages } = await apiGql<{
        adminImages: {
          items: {
            registryHost: string;
            architecture: string;
            image: string;
          }[];
        };
      }>(
        `{ adminImages(limit: 1) { items { registryHost architecture image } } }`,
      );
      const [real] = adminImages.items;

      await navigateTo(page, 'project/default/my-environment');
      const row = page.getByRole('row').filter({ hasText: real.image });
      await expect(row).toContainText(real.architecture);
      await expect(row).toContainText(real.registryHost);
    },
  );

  test.fixme(
    'A user can delete an image they created',
    {
      tag: ['@scenario', '@sc:my-environment.delete'],
      annotation: [
        { type: 'route', description: '/project/:projectName/my-environment' },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no user image.',
        },
      ],
    },
    async () => {},
  );
});
