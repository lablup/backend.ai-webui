// Scenario tests of the Prometheus preset feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Prometheus preset scenarios',
  { tag: ['@prometheus-preset'] },
  () => {
    test.fixme(
      'Admin can create a Prometheus preset',
      {
        tag: ['@scenario', '@sc:prometheus-preset.create'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a Prometheus preset',
      {
        tag: ['@scenario', '@sc:prometheus-preset.edit'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a Prometheus preset',
      {
        tag: ['@scenario', '@sc:prometheus-preset.delete'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
