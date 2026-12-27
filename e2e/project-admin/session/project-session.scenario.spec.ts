// Scenario tests of the Project session feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Project session scenarios',
  { tag: ['@project-session'] },
  () => {
    test.fixme(
      "A project admin can find another member's session and view its detail",
      {
        tag: ['@scenario', '@sc:project-session.view-detail'],
        annotation: [
          { type: 'route', description: '/project/:projectName/admin/session' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'A project admin can view the page of a project session',
      {
        tag: ['@scenario', '@sc:project-session.view-page'],
        annotation: [
          {
            type: 'route',
            description: '/project/:projectName/admin/session/:sessionId',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      "A project admin can terminate another member's session",
      {
        tag: ['@scenario', '@sc:project-session.terminate'],
        annotation: [
          { type: 'route', description: '/project/:projectName/admin/session' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
