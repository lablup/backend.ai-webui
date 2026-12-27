// Scenario tests of the Information feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Information scenarios', { tag: ['@information'] }, () => {
  test.fixme(
    'Admin can view the server version and component information',
    {
      tag: ['@scenario', '@sc:information.view'],
      annotation: [
        { type: 'route', description: '/admin/information' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
