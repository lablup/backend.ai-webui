// Scenario tests of the IP masking feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('IP masking scenarios', { tag: ['@ip-masking'] }, () => {
  test.fixme(
    'Admin can create a client IP masking policy',
    {
      tag: ['@scenario', '@sc:ip-masking.create'],
      annotation: [
        { type: 'route', description: '/admin/maintenance' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit a client IP masking policy',
    {
      tag: ['@scenario', '@sc:ip-masking.edit'],
      annotation: [
        { type: 'route', description: '/admin/maintenance' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a client IP masking policy',
    {
      tag: ['@scenario', '@sc:ip-masking.delete'],
      annotation: [
        { type: 'route', description: '/admin/maintenance' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
