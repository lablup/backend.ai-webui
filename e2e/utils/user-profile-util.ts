import {
  KeyPairModal,
  UserSettingModal,
} from './classes/user/UserSettingModal';
import { navigateTo } from './test-util';
import { expect, type Page, type Locator } from '@playwright/test';

/**
 * The Credential page's "Users" tab button.
 *
 * `BAICard`'s `tabList` renders a `nav[aria-label="Tabs"]` of plain
 * `<button>`s (BAITabList / Astryx `TabList`); `role="tab"` is never emitted
 * unless `TabList` is given `role="tablist"`, which this app never does.
 */
export function usersTabButton(page: Page): Locator {
  return page
    .getByRole('navigation', { name: 'Tabs' })
    .getByRole('button', { name: 'Users' });
}

/**
 * Opens the Credential page and waits until the Users list has rendered.
 * `page.goto` re-bootstraps the whole shell, and the lazy page plus its user
 * query regularly land 6-9s after navigation — past the 5s expect default.
 */
export async function navigateToUsersPage(page: Page): Promise<void> {
  await navigateTo(page, 'credential');
  await expect(usersTabButton(page)).toBeVisible({ timeout: 20000 });
  await expect(
    page.getByRole('radio', { name: 'Active', exact: true }),
  ).toBeChecked({ timeout: 20000 });
}

/**
 * The "My Account Information" profile dialog. Replaces the dead `.ant-modal`
 * selector — the modal is an Astryx dialog with an accessible name.
 */
export function profileModal(page: Page): Locator {
  return page.getByRole('dialog', { name: 'My Account Information' });
}

/**
 * The overflow ("More") dropdown trigger beside the Credential page's
 * "Create User" button, scoped to their `ButtonGroup` (role="group",
 * name "Create User") so it does not also match each row's "More actions".
 */
export function createUserMoreButton(page: Page): Locator {
  return page
    .getByRole('group', { name: 'Create User' })
    .getByRole('button', { name: 'More', exact: true });
}

/**
 * Clicks a BAINameActionCell action by its title (the button's aria-label),
 * whether it is an inline icon button or an item of a "More actions" menu.
 */
export async function clickRowAction(
  page: Page,
  row: Locator,
  actionTitle: string,
) {
  await row.hover();
  const moreActionsIn = (scope: Locator | Page) =>
    scope.getByRole('button', { name: 'More actions', exact: true });
  const expandedMoreButtons = row.getByRole('button', {
    name: 'More actions',
    exact: true,
    expanded: true,
  });
  // Retried as a whole: the row's cells mount and re-measure their overflow
  // after the row is visible (BAINameActionCell, the Labels cell's Suspense).
  await expect(async () => {
    if ((await expandedMoreButtons.count()) > 0) {
      await page.keyboard.press('Escape');
      await expect(expandedMoreButtons).toHaveCount(0);
    }
    const menuCells = row
      .getByRole('cell')
      .filter({ has: moreActionsIn(page) });
    for (const cell of await menuCells.all()) {
      const moreButton = moreActionsIn(cell);
      // The Labels cell's hover-only button passes isVisible() but takes no
      // clicks, so check that a click would land before making it.
      const clickable = await moreButton
        .click({ trial: true, timeout: 1000 })
        .then(
          () => true,
          () => false,
        );
      if (!clickable) continue;
      await moreButton.click();
      await expect(moreButton).toHaveAttribute('aria-expanded', 'true');
      // The opened menu is the element the trigger's aria-controls names.
      const menuId = await moreButton.getAttribute('aria-controls');
      const menu = page.locator(`[id="${menuId}"]`);
      await expect(menu.getByRole('menuitem').first()).toBeVisible();
      const menuItem = menu.getByRole('menuitem', {
        name: actionTitle,
        exact: true,
      });
      if (await menuItem.isVisible()) {
        await menuItem.click();
        return;
      }
      await page.keyboard.press('Escape');
      await expect(moreButton).toHaveAttribute('aria-expanded', 'false');
    }
    await row
      .getByRole('button', { name: actionTitle, exact: true })
      .click({ timeout: 1000 });
  }, `Action "${actionTitle}" not found in row`).toPass({ timeout: 15000 });
}

/**
 * Opens the User Profile Setting Modal by clicking the user dropdown
 * and selecting the "My Account" menu item.
 */
export async function openProfileModal(page: Page) {
  await page.getByTestId('user-dropdown-button').click();
  await page.getByRole('menuitem', { name: 'My Account' }).click();
  await expect(
    page.getByRole('dialog', { name: 'My Account Information' }),
  ).toBeVisible();
}

/**
 * Reads the current client IP displayed in the modal's helper text.
 */
export async function getCurrentClientIp(page: Page): Promise<string> {
  const ipText = await page.getByText(/Current client IP:/).textContent();
  const match = ipText?.match(/Current client IP:\s*(.+)/);
  return match?.[1]?.trim() ?? '';
}

/**
 * Gets the Allowed Client IP form item container within a modal or page.
 * `UserSettingModal.tsx` renders this field via `BAIFormItem`
 * (`.uic-form-item`).
 */
export function getAllowedClientIpFormItem(container: Locator) {
  return container
    .locator('.uic-form-item')
    .filter({ hasText: 'Allowed client IP' });
}

/**
 * Adds IP tags to the Allowed Client IP select field within a container.
 */
export async function addIpTags(container: Locator, ips: string[]) {
  const formItem = getAllowedClientIpFormItem(container);
  const selectInput = formItem.getByRole('combobox');
  for (const ip of ips) {
    await selectInput.click();
    await selectInput.fill(ip);
    await selectInput.press('Enter');
  }
  await selectInput.press('Tab');
}

/**
 * Removes all IP tags from the Allowed Client IP select field within a container.
 * Uses keyboard Backspace on the combobox input to remove tags one by one,
 * which is robust against Ant Design version changes in tag close button selectors.
 */
export async function removeAllIpTags(container: Locator) {
  const formItem = getAllowedClientIpFormItem(container);
  const selectInput = formItem.getByRole('combobox');
  await selectInput.click();
  // Backspace removes the last tag; each tag renders as a "Remove {ip}"
  // button. The safety cap stops a stuck DOM from looping forever.
  const tags = formItem.getByRole('button', { name: /^Remove /i });
  for (let safety = 0; safety < 100; safety++) {
    const remaining = await tags.count();
    if (remaining === 0) break;
    await selectInput.press('Backspace');
    await tags
      .nth(remaining - 1)
      .waitFor({ state: 'detached', timeout: 1000 })
      .catch(() => {});
  }
  // Press Tab to blur the combobox without closing the modal (Escape would close it)
  await selectInput.press('Tab');
}

/**
 * Creates a fresh, disposable user through the admin credential UI.
 *
 * Used so profile-editing / allowed-client-IP tests never mutate a shared
 * account (e.g. `admin@lablup.com`). The caller must be logged in as an admin
 * on `adminPage` before invoking this. See FR-3138.
 */
export async function createDisposableUser(
  adminPage: Page,
  email: string,
  username: string,
  password: string,
): Promise<void> {
  await navigateToUsersPage(adminPage);

  await adminPage.getByRole('button', { name: 'Create User' }).click();
  const userSettingModal = UserSettingModal.forCreate(adminPage);
  await userSettingModal.createUser(email, username, password);

  // A key pair is generated on creation — acknowledge and close the modal.
  const keyPairModal = new KeyPairModal(adminPage);
  await keyPairModal.waitForVisible();
  await keyPairModal.close();
  await userSettingModal.waitForHidden();

  await expect(adminPage.getByRole('cell', { name: email })).toBeVisible({
    timeout: 10000,
  });
}

/**
 * Derives a guaranteed-different IP from the given IP by changing the last octet.
 * Falls back to '99.99.99.99' if no valid IP is provided.
 */
export function deriveDifferentIp(currentIp: string): string {
  if (!currentIp || !currentIp.trim()) return '99.99.99.99';
  const parts = currentIp.trim().split('.');
  if (parts.length !== 4) return '99.99.99.99';
  const lastOctet = parseInt(parts[3], 10);
  parts[3] = String(lastOctet === 255 ? lastOctet - 1 : lastOctet + 1);
  return parts.join('.');
}
