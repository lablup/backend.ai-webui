// Scenario tests of the System settings feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe(
  'System settings scenarios',
  { tag: ['@system-settings'] },
  () => {
    test.fixme(
      'Admin can change a setting and change it back',
      {
        tag: ['@scenario', '@sc:system-settings.edit'],
        annotation: [
          { type: 'route', description: '/admin/system-settings' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can view the settings as JSON',
      {
        tag: ['@scenario', '@sc:system-settings.view-json'],
        annotation: [
          { type: 'route', description: '/admin/system-settings' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can publish an announcement',
      {
        tag: ['@scenario', '@sc:system-settings.publish-announcement'],
        annotation: [
          { type: 'route', description: '/admin/system-settings' },
          { type: 'route', description: '/project/:projectName/dashboard' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );

    test.fixme(
      'Admin can view the configurations and go to the scheduling profiles',
      {
        tag: ['@scenario', '@sc:system-settings.view-configurations'],
        annotation: [
          { type: 'route', description: '/admin/system-settings' },
          { type: 'route', description: '/admin/scheduler' },
          { type: 'fixme', description: 'Not written yet' },
        ],
      },
      async () => {},
    );
  },
);
