// Scenario tests of the Deployment feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Deployment scenarios', { tag: ['@deployment'] }, () => {
  test.fixme(
    'A user can create a deployment from a model folder that becomes ready',
    {
      tag: ['@scenario', '@sc:deployment.create'],
      annotation: [
        { type: 'route', description: '/project/:projectName/deployments' },
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can start a deployment from a data folder',
    {
      tag: ['@scenario', '@sc:deployment.create-from-folder'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a general deployment from an image',
    {
      tag: ['@scenario', '@sc:deployment.create-general'],
      annotation: [
        { type: 'route', description: '/project/:projectName/deployments' },
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the status, replicas and audit log of a deployment',
    {
      tag: ['@scenario', '@sc:deployment.view-detail'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the log of a replica',
    {
      tag: ['@scenario', '@sc:deployment.view-logs'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description: 'Cannot run: v2 returns an empty log body.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can add a revision from a preset',
    {
      tag: ['@scenario', '@sc:deployment.add-revision-preset'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can add a revision by entering it',
    {
      tag: ['@scenario', '@sc:deployment.add-revision-custom'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can compare two revisions',
    {
      tag: ['@scenario', '@sc:deployment.compare-revisions'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can apply an earlier revision again',
    {
      tag: ['@scenario', '@sc:deployment.rollback'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the number of replicas',
    {
      tag: ['@scenario', '@sc:deployment.scale'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can add an auto scaling rule',
    {
      tag: ['@scenario', '@sc:deployment.create-scaling-rule'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can edit an auto scaling rule',
    {
      tag: ['@scenario', '@sc:deployment.edit-scaling-rule'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete an auto scaling rule',
    {
      tag: ['@scenario', '@sc:deployment.delete-scaling-rule'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can issue an access token',
    {
      tag: ['@scenario', '@sc:deployment.create-access-token'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description:
            'Cannot run: The local stack creates no deployment address.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete an access token',
    {
      tag: ['@scenario', '@sc:deployment.delete-access-token'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description:
            'Cannot run: The local stack creates no deployment address.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete a deployment and find it in the terminated tab',
    {
      tag: ['@scenario', '@sc:deployment.delete'],
      annotation: [
        { type: 'route', description: '/project/:projectName/deployments' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
