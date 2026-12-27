// Scenario tests of the Access feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Access scenarios', { tag: ['@access'] }, () => {
  test.fixme(
    'A user without permission is blocked from an admin address',
    {
      tag: ['@scenario', '@sc:access.user-to-admin'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A project member is blocked from a project settings address',
    {
      tag: ['@scenario', '@sc:access.user-to-project-admin'],
      annotation: [
        { type: 'route', description: '/project/:projectName/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A domain admin is blocked from admin screens outside their permission',
    {
      tag: ['@scenario', '@sc:access.domain-admin-limits'],
      annotation: [
        { type: 'route', description: '/admin/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user sees a guidance screen at an address that does not exist',
    {
      tag: ['@scenario', '@sc:access.not-found'],
      annotation: [
        { type: 'route', description: '/error' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user sees guidance at the address of a project that does not exist',
    {
      tag: ['@scenario', '@sc:access.unknown-project'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can return to the first screen from the error screen',
    {
      tag: ['@scenario', '@sc:access.error-page'],
      annotation: [
        { type: 'route', description: '/error' },
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user opening an old address is moved to the new screen',
    {
      tag: ['@scenario', '@sc:access.legacy-url'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/admin/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user sees blocked menus hidden and inactive menus marked',
    {
      tag: ['@scenario', '@sc:access.menu-blocklist'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
