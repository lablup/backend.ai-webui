// Scenario tests of the Admin deployment feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Admin deployment scenarios',
  { tag: ['@admin-deployment'] },
  () => {
    test.fixme(
      'Admin can find any deployment by owner and label',
      {
        tag: ['@scenario', '@sc:admin-deployment.list'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      "Admin can edit another user's deployment",
      {
        tag: ['@scenario', '@sc:admin-deployment.edit'],
        annotation: [
          { type: 'route', description: '/admin/deployments/:deploymentId' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      "Admin can delete another user's deployment",
      {
        tag: ['@scenario', '@sc:admin-deployment.delete'],
        annotation: [
          { type: 'route', description: '/admin/deployments' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
