// Scenario tests of the Reservoir feature (rules: e2e/README.md).
import { domainId } from '../../utils/scenario-admin';
import { apiGql } from '../../utils/scenario-api';
import {
  getSideNavItem,
  loginAsAdmin,
  navigateTo,
} from '../../utils/test-util';
import {
  effectiveValuesOf,
  rowByKey,
  type SettingsDocument,
} from '../../utils/webui-settings-util';
import { expect, test } from '@playwright/test';

/** Whether the domain's saved settings turn Reservoir on. */
async function isReservoirOn(): Promise<boolean> {
  const { scopedAppConfigFragments } = await apiGql<{
    scopedAppConfigFragments: {
      items: { name: string; settings: { settings?: SettingsDocument } }[];
    };
  }>(
    `query ($scope: AppConfigFragmentScope!) {
       scopedAppConfigFragments(scope: $scope, limit: 100) {
         items { name settings }
       }
     }`,
    { scope: { domainId: await domainId() } },
  );
  const domain = scopedAppConfigFragments.items.find(
    (item) => item.name === 'domainConfig',
  )?.settings.settings;
  return (
    effectiveValuesOf({ public: undefined, domain, global: undefined }, [
      rowByKey('enableReservoir'),
    ]).enableReservoir === true
  );
}

test.describe('Reservoir scenarios', { tag: ['@reservoir'] }, () => {
  test(
    'Admin finds no menu and sees guidance when the server has the reservoir off',
    {
      tag: ['@scenario', '@sc:reservoir.disabled'],
      annotation: { type: 'route', description: '/admin/reservoir' },
    },
    async ({ page, request }) => {
      // Nothing is mocked or changed: the server's own setting decides.
      test.skip(await isReservoirOn(), 'Reservoir is turned on on this server');
      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/environment');
      await expect(getSideNavItem(page, 'Environments')).toBeVisible();
      await expect(getSideNavItem(page, 'Reservoir')).toHaveCount(0);

      await navigateTo(page, 'admin/reservoir');

      await expect(
        page.getByText('This page is not available on this server.'),
      ).toBeVisible();
      await expect(page.getByRole('table')).toHaveCount(0);
    },
  );

  test.fixme(
    'Admin can read the model list of an external storage',
    {
      tag: ['@scenario', '@sc:reservoir.scan'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can download an artifact version and cancel it',
    {
      tag: ['@scenario', '@sc:reservoir.pull'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can import an artifact into a data folder',
    {
      tag: ['@scenario', '@sc:reservoir.import'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can deactivate an artifact and activate it again',
    {
      tag: ['@scenario', '@sc:reservoir.deactivate'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a downloaded version',
    {
      tag: ['@scenario', '@sc:reservoir.delete-version'],
      annotation: [
        { type: 'route', description: '/admin/reservoir/:artifactId' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view an artifact detail',
    {
      tag: ['@scenario', '@sc:reservoir.view-detail'],
      annotation: [
        { type: 'route', description: '/admin/reservoir/:artifactId' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );
});
