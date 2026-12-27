// Scenario tests of the Resource policy feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Resource policy scenarios',
  { tag: ['@resource-policy'] },
  () => {
    test.fixme(
      'Admin can create a resource policy',
      {
        tag: ['@scenario', '@sc:resource-policy.create'],
        annotation: [
          { type: 'route', description: '/admin/resource-policy' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a resource policy',
      {
        tag: ['@scenario', '@sc:resource-policy.edit'],
        annotation: [
          { type: 'route', description: '/admin/resource-policy' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a resource policy',
      {
        tag: ['@scenario', '@sc:resource-policy.delete'],
        annotation: [
          { type: 'route', description: '/admin/resource-policy' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
