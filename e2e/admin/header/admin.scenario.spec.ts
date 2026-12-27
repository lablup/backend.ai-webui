// Scenario tests of the Admin feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Admin scenarios', { tag: ['@admin'] }, () => {
  test.fixme(
    'Admin can switch between the user console and the admin console',
    {
      tag: ['@scenario', '@sc:admin.switch-console'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/admin/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view and close the first visit tour',
    {
      tag: ['@scenario', '@sc:admin.first-visit-tour'],
      annotation: [
        { type: 'route', description: '/admin/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
