// Scenario tests of the Deployment preset feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Deployment preset scenarios',
  { tag: ['@deployment-preset'] },
  () => {
    test.fixme(
      'Admin can create a deployment preset',
      {
        tag: ['@scenario', '@sc:deployment-preset.create'],
        annotation: [
          {
            type: 'route',
            description: '/admin/deployments/deployment-presets/new',
          },
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a deployment preset',
      {
        tag: ['@scenario', '@sc:deployment-preset.edit'],
        annotation: [
          {
            type: 'route',
            description: '/admin/deployments/deployment-presets/:presetId/edit',
          },
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a deployment preset',
      {
        tag: ['@scenario', '@sc:deployment-preset.delete'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
