// Scenario tests of the Project feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Project scenarios', { tag: ['@project'] }, () => {
  test.fixme(
    'Admin can create a project',
    {
      tag: ['@scenario', '@sc:project.create'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit a project',
    {
      tag: ['@scenario', '@sc:project.edit'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the resource policy of several projects at once',
    {
      tag: ['@scenario', '@sc:project.edit-bulk'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can add and remove project members',
    {
      tag: ['@scenario', '@sc:project.edit-members'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can grant and revoke the project admin role',
    {
      tag: ['@scenario', '@sc:project.set-admin'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can deactivate a project and activate it again',
    {
      tag: ['@scenario', '@sc:project.deactivate'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can permanently delete an inactive project',
    {
      tag: ['@scenario', '@sc:project.purge'],
      annotation: [
        { type: 'route', description: '/admin/project' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
