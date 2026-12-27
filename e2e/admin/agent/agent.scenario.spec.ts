// Scenario tests of the Agent feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Agent scenarios', { tag: ['@agent'] }, () => {
  test.fixme(
    'Admin can view agents by status and open one',
    {
      tag: ['@scenario', '@sc:agent.view-detail'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the scheduling settings of an agent',
    {
      tag: ['@scenario', '@sc:agent.edit-settings'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can move an agent to another resource group',
    {
      tag: ['@scenario', '@sc:agent.move-resource-group'],
      annotation: [
        { type: 'route', description: '/admin/agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
