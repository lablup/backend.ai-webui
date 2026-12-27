// Scenario tests of the Storage feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Storage scenarios', { tag: ['@storage'] }, () => {
  test.fixme(
    'Admin can view a storage proxy and its detail',
    {
      tag: ['@scenario', '@sc:storage.view-detail'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the folder permissions of a domain, project or policy',
    {
      tag: ['@scenario', '@sc:storage.edit-permissions'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the storage policy of a user or project',
    {
      tag: ['@scenario', '@sc:storage.change-policy'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
