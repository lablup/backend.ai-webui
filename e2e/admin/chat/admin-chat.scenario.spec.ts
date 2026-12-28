// Scenario tests of the Admin chat feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';
import {
  getSideNavItem,
  loginAsAdmin,
  navigateTo,
} from '../../utils/test-util';
import { expect } from '@playwright/test';

test.describe('Admin chat scenarios', { tag: ['@admin-chat'] }, () => {
  test(
    'Admin can open a chat in the admin console',
    {
      tag: ['@scenario', '@sc:admin-chat.open'],
      annotation: [{ type: 'route', description: '/admin/chat' }],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'admin/dashboard');

      await getSideNavItem(page, 'Chat').click();

      await expect(page).toHaveURL(/\/admin\/chat/);
      await expect(
        page.getByText('Select a deployment to start chatting.'),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'New Chat' }),
      ).toBeVisible();
    },
  );
});
