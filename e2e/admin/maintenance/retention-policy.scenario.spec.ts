// Scenario tests of the Retention policy feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Retention policy scenarios',
  { tag: ['@retention-policy'] },
  () => {
    test.fixme(
      'Admin can create a data retention policy',
      {
        tag: ['@scenario', '@sc:retention-policy.create'],
        annotation: [
          { type: 'route', description: '/admin/maintenance' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a data retention policy',
      {
        tag: ['@scenario', '@sc:retention-policy.edit'],
        annotation: [
          { type: 'route', description: '/admin/maintenance' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a data retention policy',
      {
        tag: ['@scenario', '@sc:retention-policy.delete'],
        annotation: [
          { type: 'route', description: '/admin/maintenance' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
