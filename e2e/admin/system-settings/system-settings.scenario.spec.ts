// Scenario tests of the System settings feature (rules: e2e/README.md).
import { domainId, uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { adminPartOnly, toast } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import {
  changedMarker,
  openWebUISettings,
  resetRow,
  rowCheckbox,
  settingRow,
  suppressAdminViewSwitchTour,
} from '../../utils/webui-settings-util';
import { expect } from '@playwright/test';

const SETTINGS = { type: 'route', description: '/admin/system-settings' };
const DASHBOARD = {
  type: 'route',
  description: '/project/:projectName/dashboard',
};
const SCHEDULER = { type: 'route', description: '/admin/scheduler' };

type Cleanup = (remove: () => Promise<unknown>) => void;
type Fragment = {
  entityId: string;
  name: string;
  settings: { settings?: Record<string, unknown> };
};

/** The domain document of the `default` domain, the one both tests write. */
async function domainFragment() {
  const { scopedAppConfigFragments } = await apiGql<{
    scopedAppConfigFragments: { items: Fragment[] };
  }>(
    `query ($scope: AppConfigFragmentScope!) {
       scopedAppConfigFragments(scope: $scope, limit: 100) {
         items { entityId name settings }
       }
     }`,
    { scope: { domainId: await domainId() } },
  );
  return scopedAppConfigFragments.items.find(
    (item) => item.name === 'domainConfig',
  );
}

const domainSettings = async () => (await domainFragment())?.settings.settings;

/** Removes one setting from the domain document: its row then has the default. */
async function clearDomainSetting(key: string) {
  const fragment = await domainFragment();
  if (!fragment?.settings.settings) return;
  const { [key]: _removed, ...rest } = fragment.settings.settings;
  await apiGql(
    `mutation ($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
       updateAppConfigFragment(id: $id, input: $input) { entityId }
     }`,
    {
      id: fragment.entityId,
      input: { settings: { ...fragment.settings, settings: rest } },
    },
  );
}

/** Puts the domain document back as it is now, also when there is none. */
async function restoreDomainDocument(cleanup: Cleanup) {
  const before = await domainFragment();
  cleanup(async () => {
    const after = await domainFragment();
    if (after && !before) {
      await apiGql(
        `mutation ($id: UUID!) { purgeAppConfigFragment(id: $id) { entityId } }`,
        { id: after.entityId },
      );
    } else if (after && before) {
      await apiGql(
        `mutation ($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
           updateAppConfigFragment(id: $id, input: $input) { entityId }
         }`,
        { id: after.entityId, input: { settings: before.settings } },
      );
    }
    expect((await domainFragment())?.settings).toEqual(before?.settings);
  });
}

test.describe(
  'System settings scenarios',
  { tag: ['@system-settings'] },
  () => {
    // Two tests write the same document.
    test.describe.configure({ mode: 'default' });

    test.beforeEach(async ({ page, request }) => {
      await suppressAdminViewSwitchTour(page);
      await loginAsAdmin(page, request);
    });

    test(
      'Admin can change a setting and change it back',
      {
        tag: ['@scenario', '@sc:system-settings.edit'],
        annotation: [SETTINGS],
      },
      async ({ page, cleanup }) => {
        adminPartOnly();
        await restoreDomainDocument(cleanup);
        const key = 'allowCLIDownloadPanel';
        await clearDomainSetting(key);
        await openWebUISettings(page);
        const row = settingRow(page, key);
        const box = rowCheckbox(row);
        const wasChecked = await box.isChecked();

        await box.click();
        await expect(box).toBeChecked({ checked: !wasChecked });
        await expect(changedMarker(row)).toBeVisible();
        await expect
          .poll(async () => (await domainSettings())?.[key])
          .toBe(!wasChecked);

        await resetRow(page, row);
        await expect(box).toBeChecked({ checked: wasChecked });
        await expect(changedMarker(row)).toBeHidden();
        await expect
          .poll(async () => (await domainSettings())?.[key])
          .toBeUndefined();
      },
    );

    test(
      'Admin can view the settings as JSON',
      {
        tag: ['@scenario', '@sc:system-settings.view-json'],
        annotation: [SETTINGS],
      },
      async ({ page }) => {
        await openWebUISettings(page);
        const key = 'allowCLIDownloadPanel';
        const checked = await rowCheckbox(settingRow(page, key)).isChecked();
        await page.getByTestId('webui-settings-json-config').click();

        const dialog = page.getByRole('dialog', { name: 'JSON Config' });
        const editor = dialog.getByRole('textbox');
        await expect(editor).toContainText('"domain"');
        await expect(editor).toContainText('"global"');
        await expect(editor).toContainText('"public"');
        await expect(editor).toContainText(`"${key}": ${checked}`);
        await dialog.getByRole('button', { name: 'Cancel' }).click();
        await expect(dialog).toBeHidden();
      },
    );

    test(
      'Admin can publish an announcement',
      {
        tag: ['@scenario', '@sc:system-settings.publish-announcement'],
        annotation: [SETTINGS, DASHBOARD],
      },
      async ({ page, cleanup }) => {
        adminPartOnly();
        await restoreDomainDocument(cleanup);
        const title = uniqueName('announcement');
        await openWebUISettings(page);

        await page.getByRole('button', { name: 'Edit Announcement' }).click();
        const modal = page
          .getByRole('dialog')
          .filter({ hasText: 'Edit Announcement' });
        await modal.getByRole('textbox', { name: 'Title' }).fill(title);
        await modal
          .getByRole('button', { name: 'Publish', exact: true })
          .click();
        await expect(toast(page, 'Announcement updated.')).toBeVisible();
        await expect(modal).toBeHidden();

        await navigateTo(page, 'project/default/dashboard');
        await expect(page.getByText(title)).toBeVisible();
        expect((await domainSettings())?.announcement).toMatchObject({
          enabled: true,
          title,
        });
      },
    );

    test(
      'Admin can view the configurations and go to the scheduling profiles',
      {
        tag: ['@scenario', '@sc:system-settings.view-configurations'],
        annotation: [SETTINGS, SCHEDULER],
      },
      async ({ page }) => {
        await navigateTo(page, 'admin/system-settings?tab=configurations');

        await expect(page.getByTestId('settings-plugins')).toBeVisible();
        await expect(page.getByTestId('settings-enterprise')).toBeVisible();
        await page.getByRole('link', { name: 'Scheduling profiles' }).click();

        await expect(page).toHaveURL(/\/admin\/scheduler(\?|$)/);
        await expect(
          page.getByRole('row').filter({ hasText: 'default' }),
        ).toBeVisible();
      },
    );
  },
);
