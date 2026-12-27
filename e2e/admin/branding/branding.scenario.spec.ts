// Scenario tests of the Branding feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Branding scenarios', { tag: ['@branding'] }, () => {
  test.fixme(
    'Admin can change the logo and theme and apply them to the domain',
    {
      tag: ['@scenario', '@sc:branding.apply'],
      annotation: [
        { type: 'route', description: '/admin/branding' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can create a branding draft and discard it',
    {
      tag: ['@scenario', '@sc:branding.discard-draft'],
      annotation: [
        { type: 'route', description: '/admin/branding' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
