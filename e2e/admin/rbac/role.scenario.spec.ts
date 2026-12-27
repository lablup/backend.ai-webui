// Scenario tests of the Role feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Role scenarios', { tag: ['@role'] }, () => {
  test.fixme(
    'Admin can create a role',
    {
      tag: ['@scenario', '@sc:role.create'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit the name and description of a role',
    {
      tag: ['@scenario', '@sc:role.edit'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the permissions of a role',
    {
      tag: ['@scenario', '@sc:role.edit-permissions'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can assign a role to a user',
    {
      tag: ['@scenario', '@sc:role.assign'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can remove a role from a user',
    {
      tag: ['@scenario', '@sc:role.unassign'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can deactivate a role and activate it again',
    {
      tag: ['@scenario', '@sc:role.deactivate'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can permanently delete an inactive role',
    {
      tag: ['@scenario', '@sc:role.purge'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can view the role presets',
    {
      tag: ['@scenario', '@sc:role.view-presets'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the permissions of a role preset',
    {
      tag: ['@scenario', '@sc:role.edit-preset-permissions'],
      annotation: [
        { type: 'route', description: '/admin/rbac' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
