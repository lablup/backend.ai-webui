// Scenario tests of the Plugin feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Plugin scenarios', { tag: ['@plugin'] }, () => {
  test.fixme(
    'A user can open a menu added by a plugin',
    {
      tag: ['@scenario', '@sc:plugin.open-menu'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can see the link a plugin adds to the login screen',
    {
      tag: ['@scenario', '@sc:plugin.open-login-link'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
