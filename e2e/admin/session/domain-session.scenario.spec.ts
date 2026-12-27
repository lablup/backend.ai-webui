// Scenario tests of the Domain session feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Domain session scenarios', { tag: ['@domain-session'] }, () => {
  test.fixme(
    'A domain admin sees only the sessions of their domain',
    {
      tag: ['@scenario', '@sc:domain-session.list'],
      annotation: [
        { type: 'route', description: '/admin/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
