// Scenario tests of the Search feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Search scenarios', { tag: ['@search'] }, () => {
  test.fixme(
    'A user can find a screen or a setting with the global search and go to it',
    {
      tag: ['@scenario', '@sc:search.open-page'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
