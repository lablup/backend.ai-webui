// Scenario tests of the Model store feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Model store scenarios', { tag: ['@model-store'] }, () => {
  test.fixme(
    'A user can search for a model',
    {
      tag: ['@scenario', '@sc:model-store.search'],
      annotation: [
        { type: 'route', description: '/project/:projectName/model-store' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can read the description on a model card',
    {
      tag: ['@scenario', '@sc:model-store.view-detail'],
      annotation: [
        { type: 'route', description: '/project/:projectName/model-store' },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no model card.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can deploy directly from a model card',
    {
      tag: ['@scenario', '@sc:model-store.deploy'],
      annotation: [
        { type: 'route', description: '/project/:projectName/model-store' },
        {
          type: 'route',
          description: '/project/:projectName/deployments/:deploymentId',
        },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no model card.',
        },
      ],
    },
    async () => {},
  );
});
