// Scenario tests of the Resource preset feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Resource preset scenarios',
  { tag: ['@resource-preset'] },
  () => {
    test.fixme(
      'Admin can create a resource preset',
      {
        tag: ['@scenario', '@sc:resource-preset.create'],
        annotation: [
          { type: 'route', description: '/admin/environment' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a resource preset',
      {
        tag: ['@scenario', '@sc:resource-preset.edit'],
        annotation: [
          { type: 'route', description: '/admin/environment' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a resource preset',
      {
        tag: ['@scenario', '@sc:resource-preset.delete'],
        annotation: [
          { type: 'route', description: '/admin/environment' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
