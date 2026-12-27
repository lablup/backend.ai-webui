// Scenario tests of the Reservoir feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Reservoir scenarios', { tag: ['@reservoir'] }, () => {
  test.fixme(
    'Admin finds no menu and sees guidance when the server has the reservoir off',
    {
      tag: ['@scenario', '@sc:reservoir.disabled'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can read the model list of an external storage',
    {
      tag: ['@scenario', '@sc:reservoir.scan'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can download an artifact version and cancel it',
    {
      tag: ['@scenario', '@sc:reservoir.pull'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can import an artifact into a data folder',
    {
      tag: ['@scenario', '@sc:reservoir.import'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can deactivate an artifact and activate it again',
    {
      tag: ['@scenario', '@sc:reservoir.deactivate'],
      annotation: [
        { type: 'route', description: '/admin/reservoir' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a downloaded version',
    {
      tag: ['@scenario', '@sc:reservoir.delete-version'],
      annotation: [
        { type: 'route', description: '/admin/reservoir/:artifactId' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view an artifact detail',
    {
      tag: ['@scenario', '@sc:reservoir.view-detail'],
      annotation: [
        { type: 'route', description: '/admin/reservoir/:artifactId' },
        {
          type: 'fixme',
          description:
            'Cannot run: Reservoir is turned off on the local stack.',
        },
      ],
    },
    async () => {},
  );
});
