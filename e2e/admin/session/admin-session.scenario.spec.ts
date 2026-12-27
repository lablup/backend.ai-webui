// Scenario tests of the Admin session feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Admin session scenarios', { tag: ['@admin-session'] }, () => {
  test.fixme(
    'Admin can find any session and view its detail',
    {
      tag: ['@scenario', '@sc:admin-session.view-detail'],
      annotation: [
        { type: 'route', description: '/admin/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view the session page of the admin console',
    {
      tag: ['@scenario', '@sc:admin-session.view-page'],
      annotation: [
        { type: 'route', description: '/admin/session/:sessionId' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view the pending sessions of a resource group',
    {
      tag: ['@scenario', '@sc:admin-session.list-pending'],
      annotation: [
        { type: 'route', description: '/admin/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the priority of several pending sessions at once',
    {
      tag: ['@scenario', '@sc:admin-session.change-priority'],
      annotation: [
        { type: 'route', description: '/admin/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    "Admin can terminate another user's session",
    {
      tag: ['@scenario', '@sc:admin-session.terminate'],
      annotation: [
        { type: 'route', description: '/admin/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
