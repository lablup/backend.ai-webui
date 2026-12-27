// Scenario tests of the Storage policy feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Storage policy scenarios', { tag: ['@storage-policy'] }, () => {
  test.fixme(
    'Admin can create a storage policy',
    {
      tag: ['@scenario', '@sc:storage-policy.create'],
      annotation: [
        { type: 'route', description: '/admin/resource-policy' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit a storage policy',
    {
      tag: ['@scenario', '@sc:storage-policy.edit'],
      annotation: [
        { type: 'route', description: '/admin/resource-policy' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a storage policy',
    {
      tag: ['@scenario', '@sc:storage-policy.delete'],
      annotation: [
        { type: 'route', description: '/admin/resource-policy' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
