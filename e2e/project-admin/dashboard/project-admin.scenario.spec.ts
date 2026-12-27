// Scenario tests of the Project admin feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Project admin scenarios', { tag: ['@project-admin'] }, () => {
  test.fixme(
    'A project admin can enter the project settings from the menu',
    {
      tag: ['@scenario', '@sc:project-admin.enter'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/project/:projectName/admin/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A project admin can view and edit the project dashboard',
    {
      tag: ['@scenario', '@sc:project-admin.view-dashboard'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
