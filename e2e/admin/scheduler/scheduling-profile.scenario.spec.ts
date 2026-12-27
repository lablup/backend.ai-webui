// Scenario tests of the Scheduling profile feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'Scheduling profile scenarios',
  { tag: ['@scheduling-profile'] },
  () => {
    test.fixme(
      'Admin can create a scheduling profile',
      {
        tag: ['@scenario', '@sc:scheduling-profile.create'],
        annotation: [
          { type: 'route', description: '/admin/scheduler' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can edit a scheduling profile',
      {
        tag: ['@scenario', '@sc:scheduling-profile.edit'],
        annotation: [
          {
            type: 'route',
            description: '/admin/scheduler/profiles/:profileId',
          },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can delete a scheduling profile',
      {
        tag: ['@scenario', '@sc:scheduling-profile.delete'],
        annotation: [
          { type: 'route', description: '/admin/scheduler' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
