// Scenario tests of the Project member feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Project member scenarios', { tag: ['@project-member'] }, () => {
  test.fixme(
    'A project admin can find members and view inactive ones',
    {
      tag: ['@scenario', '@sc:project-member.list'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
