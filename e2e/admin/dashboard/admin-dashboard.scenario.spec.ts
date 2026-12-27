// Scenario tests of the Admin dashboard feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Admin dashboard scenarios',
  { tag: ['@admin-dashboard'] },
  () => {
    test.fixme(
      'Admin can view the summary of all resources and sessions',
      {
        tag: ['@scenario', '@sc:admin-dashboard.view'],
        annotation: [
          { type: 'route', description: '/admin/dashboard' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can add dashboard panels and revert them',
      {
        tag: ['@scenario', '@sc:admin-dashboard.edit-panels'],
        annotation: [
          { type: 'route', description: '/admin/dashboard' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
