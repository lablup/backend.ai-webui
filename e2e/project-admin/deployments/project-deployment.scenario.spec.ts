// Scenario tests of the Project deployment feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Project deployment scenarios',
  { tag: ['@project-deployment'] },
  () => {
    test.fixme(
      "A project admin can view another member's deployment",
      {
        tag: ['@scenario', '@sc:project-deployment.view-detail'],
        annotation: [
          {
            type: 'route',
            description:
              '/project/:projectName/admin/deployments/:deploymentId',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      "A project admin can edit another member's deployment",
      {
        tag: ['@scenario', '@sc:project-deployment.edit'],
        annotation: [
          {
            type: 'route',
            description:
              '/project/:projectName/admin/deployments/:deploymentId',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      "A project admin can delete another member's deployment",
      {
        tag: ['@scenario', '@sc:project-deployment.delete'],
        annotation: [
          {
            type: 'route',
            description: '/project/:projectName/admin/deployments',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
