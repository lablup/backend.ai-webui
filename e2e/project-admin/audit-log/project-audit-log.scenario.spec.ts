// Scenario tests of the Project audit log feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Project audit log scenarios',
  { tag: ['@project-audit-log'] },
  () => {
    test.fixme(
      'A project admin can find and view the audit log of the project',
      {
        tag: ['@scenario', '@sc:project-audit-log.view'],
        annotation: [
          {
            type: 'route',
            description: '/project/:projectName/admin/audit-log',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
