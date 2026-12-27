// Scenario tests of the Profile feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Profile scenarios', { tag: ['@profile'] }, () => {
  test.fixme(
    'A user can edit their name and allowed IP addresses',
    {
      tag: ['@scenario', '@sc:profile.edit'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
