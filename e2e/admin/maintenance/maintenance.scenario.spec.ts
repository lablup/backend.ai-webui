// Scenario tests of the Maintenance feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Maintenance scenarios', { tag: ['@maintenance'] }, () => {
  test.fixme(
    'Admin can rescan images and view the items that failed',
    {
      tag: ['@scenario', '@sc:maintenance.rescan-images'],
      annotation: [
        { type: 'route', description: '/admin/maintenance' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
