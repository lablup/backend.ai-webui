// Scenario tests of the Project chat feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Project chat scenarios', { tag: ['@project-chat'] }, () => {
  test.fixme(
    'A project admin can open a chat in the project settings',
    {
      tag: ['@scenario', '@sc:project-chat.open'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
