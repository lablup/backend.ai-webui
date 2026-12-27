// Scenario tests of the My environment feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('My environment scenarios', { tag: ['@my-environment'] }, () => {
  test.fixme(
    'A user can view the images they created',
    {
      tag: ['@scenario', '@sc:my-environment.list'],
      annotation: [
        { type: 'route', description: '/project/:projectName/my-environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete an image they created',
    {
      tag: ['@scenario', '@sc:my-environment.delete'],
      annotation: [
        { type: 'route', description: '/project/:projectName/my-environment' },
        {
          type: 'fixme',
          description: 'Cannot run: The local stack has no user image.',
        },
      ],
    },
    async () => {},
  );
});
