// Scenario tests of the Diagnostics feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Diagnostics scenarios', { tag: ['@diagnostics'] }, () => {
  test.fixme(
    'Admin can run diagnostics again and view only the failed items',
    {
      tag: ['@scenario', '@sc:diagnostics.run'],
      annotation: [
        { type: 'route', description: '/admin/diagnostics' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can fix a problem found by the app setting diagnostics',
    {
      tag: ['@scenario', '@sc:diagnostics.repair'],
      annotation: [
        { type: 'route', description: '/admin/diagnostics' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
