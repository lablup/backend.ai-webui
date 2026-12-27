// Scenario tests of the Model card feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Model card scenarios', { tag: ['@model-card'] }, () => {
  test.fixme(
    'Admin can create a model card',
    {
      tag: ['@scenario', '@sc:model-card.create'],
      annotation: [
        { type: 'route', description: '/admin/deployments' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit a model card',
    {
      tag: ['@scenario', '@sc:model-card.edit'],
      annotation: [
        { type: 'route', description: '/admin/deployments' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a model card',
    {
      tag: ['@scenario', '@sc:model-card.delete'],
      annotation: [
        { type: 'route', description: '/admin/deployments' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
