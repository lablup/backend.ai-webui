// Scenario tests of the Settings feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Settings scenarios', { tag: ['@settings'] }, () => {
  test.fixme(
    'A user can change the language, notifications and theme mode and keep them',
    {
      tag: ['@scenario', '@sc:settings.edit-preferences'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create an SSH key and make it the default',
    {
      tag: ['@scenario', '@sc:settings.create-ssh-key'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete an SSH key',
    {
      tag: ['@scenario', '@sc:settings.delete-ssh-key'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can save and clear the bootstrap script',
    {
      tag: ['@scenario', '@sc:settings.edit-bootstrap-script'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can save a shell configuration file',
    {
      tag: ['@scenario', '@sc:settings.edit-config-script'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the request log',
    {
      tag: ['@scenario', '@sc:settings.view-request-log'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view their login sessions and login history',
    {
      tag: ['@scenario', '@sc:settings.view-login-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can force another of their login sessions to end',
    {
      tag: ['@scenario', '@sc:settings.revoke-login-session'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can turn on the WebUI assistant and open it',
    {
      tag: ['@scenario', '@sc:settings.enable-assistant'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
