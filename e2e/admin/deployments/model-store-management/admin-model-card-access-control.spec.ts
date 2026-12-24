// spec: e2e/.agent-output/test-plan-admin-model-card.md
// section: 9. Access Control
import { ADMIN_MODEL_CARD_PATH } from '../../../utils/classes/AdminModelCardPage';
import { loginAsUser, navigateTo } from '../../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'Admin Model Card Management - Access Control',
  { tag: ['@admin-model-card', '@admin', '@functional'] },
  () => {
    test('Non-superadmin user can neither open the Admin Model Store page nor see its menu item', async ({
      page,
      request,
    }) => {
      // 9.1
      await test.step('the page shows no model card management', async () => {
        await loginAsUser(page, request, { path: ADMIN_MODEL_CARD_PATH });
        await expect(
          page.getByRole('button', { name: 'Create Model Card' }),
        ).toBeHidden({ timeout: 5000 });
      });

      // 9.2
      await test.step('the sidebar has no Admin Model Store item', async () => {
        await navigateTo(page, '');
        await expect(page.getByTestId('user-dropdown-button')).toBeVisible({
          timeout: 30000,
        });
        await expect(
          page.getByRole('link', { name: 'Model Cards' }),
        ).toBeHidden();
        await expect(
          page.getByRole('link', { name: 'Model Store Management' }),
        ).toBeHidden();
      });
    });
  },
);
