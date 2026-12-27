// Scenario tests of the Audit log feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Audit log scenarios', { tag: ['@audit-log'] }, () => {
  test.fixme(
    'Admin can find and view the audit log of the whole cluster',
    {
      tag: ['@scenario', '@sc:audit-log.view'],
      annotation: [
        { type: 'route', description: '/admin/audit-log' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
