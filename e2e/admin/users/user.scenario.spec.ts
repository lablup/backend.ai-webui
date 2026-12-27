// Scenario tests of the User feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('User scenarios', { tag: ['@user'] }, () => {
  test.fixme(
    'Admin can create a user who can then sign in',
    {
      tag: ['@scenario', '@sc:user.create'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can create several users at once',
    {
      tag: ['@scenario', '@sc:user.create-bulk'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can create users from a CSV file',
    {
      tag: ['@scenario', '@sc:user.create-from-csv'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit the name and password of a user',
    {
      tag: ['@scenario', '@sc:user.edit'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the projects, status and resource policy of several users at once',
    {
      tag: ['@scenario', '@sc:user.edit-bulk'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the projects a user belongs to',
    {
      tag: ['@scenario', '@sc:user.change-projects'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can set allowed IP addresses that block a sign-in from another address',
    {
      tag: ['@scenario', '@sc:user.restrict-ip'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can open a new tab and use the console as another user',
    {
      tag: ['@scenario', '@sc:user.act-as'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view the login sessions of a user',
    {
      tag: ['@scenario', '@sc:user.view-login-sessions'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can force a login session of a user to end',
    {
      tag: ['@scenario', '@sc:user.revoke-login-session'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can unblock a blocked user who can then sign in again',
    {
      tag: ['@scenario', '@sc:user.unblock-login'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can deactivate a user and activate them again',
    {
      tag: ['@scenario', '@sc:user.deactivate'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a user and restore them',
    {
      tag: ['@scenario', '@sc:user.delete-restore'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can permanently delete a deleted user',
    {
      tag: ['@scenario', '@sc:user.purge'],
      annotation: [
        { type: 'route', description: '/admin/users' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
