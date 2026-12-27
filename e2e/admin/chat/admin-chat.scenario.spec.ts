// Scenario tests of the Admin chat feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Admin chat scenarios', { tag: ['@admin-chat'] }, () => {
  test.fixme(
    'Admin can open a chat in the admin console',
    {
      tag: ['@scenario', '@sc:admin-chat.open'],
      annotation: [
        { type: 'route', description: '/admin/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
