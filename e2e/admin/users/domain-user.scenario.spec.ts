// Scenario tests of the Domain user feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Domain user scenarios', { tag: ['@domain-user'] }, () => {
  test.fixme(
    'A domain admin sees only users of their domain and no actions such as permanent delete',
    {
      tag: ['@scenario', '@sc:domain-user.manage-scope'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
