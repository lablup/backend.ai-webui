// Scenario tests of the Scheduling profile feature (rules: e2e/README.md).
import { uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { toast } from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const SCHEDULER = { type: 'route', description: '/admin/scheduler' };
const PROFILE = {
  type: 'route',
  description: '/admin/scheduler/profiles/:profileId',
};

type Cleanup = (remove: () => Promise<unknown>) => void;

async function findProfile(name: string) {
  const { adminSchedulingProfiles } = await apiGql<{
    adminSchedulingProfiles: {
      items: { entityId: string; pendingTimeoutSeconds: number | null }[];
    };
  }>(
    `query ($filter: AdminSchedulingProfileFilter) {
       adminSchedulingProfiles(filter: $filter, limit: 1) {
         items { entityId pendingTimeoutSeconds }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminSchedulingProfiles.items[0];
}

const purge = (id: string) =>
  apiGql(
    `mutation ($id: UUID!) { purgeSchedulingProfile(id: $id) { entityId } }`,
    { id },
  );

function removeAfter(cleanup: Cleanup, name: string) {
  cleanup(async () => {
    const profile = await findProfile(name);
    if (profile) await purge(profile.entityId);
  });
}

async function createProfile(cleanup: Cleanup, label: string) {
  const name = uniqueName(label);
  removeAfter(cleanup, name);
  const { adminCreateSchedulingProfile } = await apiGql<{
    adminCreateSchedulingProfile: { entityId: string };
  }>(
    `mutation ($input: CreateSchedulingProfileInput!) {
       adminCreateSchedulingProfile(input: $input) { entityId }
     }`,
    { input: { name } },
  );
  return { entityId: adminCreateSchedulingProfile.entityId, name };
}

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

test.describe(
  'Scheduling profile scenarios',
  { tag: ['@scheduling-profile'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await suppressAdminViewSwitchTour(page);
      await loginAsAdmin(page, request);
    });

    test(
      'Admin can create a scheduling profile',
      {
        tag: ['@scenario', '@sc:scheduling-profile.create'],
        annotation: [SCHEDULER],
      },
      async ({ page, cleanup }) => {
        const name = uniqueName('profile-create');
        removeAfter(cleanup, name);
        await navigateTo(page, 'admin/scheduler');

        await page.getByRole('button', { name: 'Create profile' }).click();
        const modal = page
          .getByRole('dialog')
          .filter({ hasText: 'Create profile' });
        await modal.getByRole('textbox', { name: 'Name' }).fill(name);
        await modal
          .getByRole('button', { name: 'Create', exact: true })
          .click();

        await expect(
          page.getByRole('heading', { name, level: 3 }),
        ).toBeVisible();
        const profile = await findProfile(name);
        expect(page.url()).toContain(
          `/admin/scheduler/profiles/${profile.entityId}`,
        );
      },
    );

    test(
      'Admin can edit a scheduling profile',
      {
        tag: ['@scenario', '@sc:scheduling-profile.edit'],
        annotation: [PROFILE],
      },
      async ({ page, cleanup }) => {
        const profile = await createProfile(cleanup, 'profile-edit');
        await navigateTo(page, `admin/scheduler/profiles/${profile.entityId}`);

        await page.getByRole('button', { name: 'Edit', exact: true }).click();
        const timeout = page.getByRole('spinbutton', {
          name: 'Pending timeout',
        });
        await timeout.fill('120');
        await timeout.press('Tab');
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(
          page.getByRole('button', { name: 'Edit', exact: true }),
        ).toBeVisible();

        await expect(page.getByText('120 seconds')).toBeVisible();
        expect((await findProfile(profile.name)).pendingTimeoutSeconds).toBe(
          120,
        );
      },
    );

    test(
      'Admin can delete a scheduling profile',
      {
        tag: ['@scenario', '@sc:scheduling-profile.delete'],
        annotation: [SCHEDULER],
      },
      async ({ page, cleanup }) => {
        const profile = await createProfile(cleanup, 'profile-delete');
        await navigateTo(page, 'admin/scheduler');

        await rowOf(page, profile.name)
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        const modal = page
          .getByRole('dialog')
          .or(page.getByRole('alertdialog'))
          .filter({ hasText: 'Delete scheduling profile' });
        await modal.getByRole('textbox').fill(profile.name);
        await modal
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        await expect(toast(page, 'Scheduling profile deleted')).toBeVisible();

        await expect(rowOf(page, profile.name)).toBeHidden();
        expect(await findProfile(profile.name)).toBeUndefined();
      },
    );
  },
);
