// Scenario tests of the Resource group feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Resource group scenarios', { tag: ['@resource-group'] }, () => {
  test.fixme(
    'Admin can create a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.create'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.edit'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the default session options of a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.edit-session-defaults'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a resource group',
    {
      tag: ['@scenario', '@sc:resource-group.delete'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
