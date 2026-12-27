// Scenario tests of the Runtime parameter feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Runtime parameter scenarios',
  { tag: ['@runtime-parameter'] },
  () => {
    test.fixme(
      'Admin can create a runtime parameter',
      {
        tag: ['@scenario', '@sc:runtime-parameter.create'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a runtime parameter',
      {
        tag: ['@scenario', '@sc:runtime-parameter.edit'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a runtime parameter',
      {
        tag: ['@scenario', '@sc:runtime-parameter.delete'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
