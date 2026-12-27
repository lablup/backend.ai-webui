// Scenario tests of the Scheduler feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Scheduler scenarios', { tag: ['@scheduler'] }, () => {
  test.fixme(
    'Admin can change the weight of a domain, project and user',
    {
      tag: ['@scenario', '@sc:scheduler.edit-weight'],
      annotation: [
        { type: 'route', description: '/admin/scheduler' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view the usage graph',
    {
      tag: ['@scenario', '@sc:scheduler.view-usage'],
      annotation: [
        { type: 'route', description: '/admin/scheduler' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
