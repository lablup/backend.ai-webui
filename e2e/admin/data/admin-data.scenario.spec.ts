// Scenario tests of the Admin data feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Admin data scenarios', { tag: ['@admin-data'] }, () => {
  test.fixme(
    'Admin can create a folder in a chosen project',
    {
      tag: ['@scenario', '@sc:admin-data.create'],
      annotation: [
        { type: 'route', description: '/admin/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    "Admin can move another user's folder to the trash and restore it",
    {
      tag: ['@scenario', '@sc:admin-data.trash-restore'],
      annotation: [
        { type: 'route', description: '/admin/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    "Admin can permanently delete another user's folder",
    {
      tag: ['@scenario', '@sc:admin-data.purge'],
      annotation: [
        { type: 'route', description: '/admin/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
