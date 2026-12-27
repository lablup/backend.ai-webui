// Scenario tests of the Agent summary feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Agent summary scenarios', { tag: ['@agent-summary'] }, () => {
  test.fixme(
    'A user can view the agent summary',
    {
      tag: ['@scenario', '@sc:agent-summary.view'],
      annotation: [
        { type: 'route', description: '/project/:projectName/agent-summary' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
