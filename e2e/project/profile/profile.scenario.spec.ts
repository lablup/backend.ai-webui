// Scenario tests of the Profile feature (rules: e2e/README.md).
import {
  createAccount,
  signIn,
  uniqueName,
} from '../../utils/scenario-account';
import { gql, test } from '../../utils/scenario-api';
import { addIpTags, profileModal } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

async function openMyAccount(page: Page) {
  await page.getByTestId('user-dropdown-button').click();
  await page.getByRole('menuitem', { name: 'My Account' }).click();
  await expect(profileModal(page)).toBeVisible();
}

test.describe('Profile scenarios', { tag: ['@profile'] }, () => {
  test(
    'A user can edit their name and allowed IP addresses',
    {
      tag: ['@scenario', '@sc:profile.edit'],
      annotation: {
        type: 'route',
        description: '/project/:projectName/dashboard',
      },
    },
    async ({ page, request, cleanup }) => {
      const account = await createAccount(cleanup);
      await signIn(page, request, account);
      const { myClientIp } = await gql<{ myClientIp: { clientIp: string } }>(
        page,
        `{ myClientIp { clientIp } }`,
      );
      // The current address stays in the list, so the account keeps its access.
      const addresses = [myClientIp.clientIp, '203.0.113.7'];
      // The server stores each address as a network.
      const stored = addresses.map(
        (address) => `${address}/${address.includes(':') ? 128 : 32}`,
      );
      const fullName = uniqueName('name');

      await openMyAccount(page);
      const modal = profileModal(page);
      await modal.getByRole('textbox', { name: 'Full Name' }).fill(fullName);
      await addIpTags(modal, addresses);
      await modal.getByRole('button', { name: 'Update', exact: true }).click();
      await expect(modal).toBeHidden();

      await expect
        .poll(async () => gql(page, `{ myUser { fullName allowedClientIps } }`))
        .toEqual({
          myUser: { fullName, allowedClientIps: stored },
        });

      await page.reload();
      // A reload boots the whole app again.
      await expect(page.getByTestId('user-dropdown-button')).toContainText(
        fullName.slice(0, 20),
        { timeout: 30_000 },
      );
      await openMyAccount(page);
      await expect(
        modal.getByRole('textbox', { name: 'Full Name' }),
      ).toHaveValue(fullName);
      for (const address of stored) {
        await expect(
          modal.getByRole('button', { name: `Remove ${address}` }),
        ).toBeVisible();
      }
    },
  );
});
