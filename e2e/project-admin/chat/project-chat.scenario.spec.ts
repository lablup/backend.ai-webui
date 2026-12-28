// Scenario tests of the Project chat feature (rules: e2e/README.md).
import { test } from '../../utils/scenario-api';
import { createProjectWithAdmin, signIn } from '../../utils/scenario-project';
import { getSideNavItem, navigateTo } from '../../utils/test-util';
import { expect } from '@playwright/test';

test.describe('Project chat scenarios', { tag: ['@project-chat'] }, () => {
  test(
    'A project admin can open a chat in the project settings',
    {
      tag: ['@scenario', '@sc:project-chat.open'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/chat' },
      ],
    },
    async ({ page, request, cleanup }) => {
      const { admin, project } = await createProjectWithAdmin(cleanup, 'chat');
      await signIn(page, request, admin);
      await navigateTo(page, `project/${project.name}/admin/dashboard`);

      await getSideNavItem(page, 'Chat').click();

      await expect(page).toHaveURL(
        new RegExp(`/project/${project.name}/admin/chat`),
      );
      await expect(
        page.getByText('Select a deployment to start chatting.'),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'New Chat' }),
      ).toBeVisible();
    },
  );
});
