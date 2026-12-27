// Scenario tests of the Registry feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Registry scenarios', { tag: ['@registry'] }, () => {
  test.fixme(
    'Admin can add a registry server',
    {
      tag: ['@scenario', '@sc:registry.create'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit a registry server',
    {
      tag: ['@scenario', '@sc:registry.edit'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can allow or block a registry for a domain',
    {
      tag: ['@scenario', '@sc:registry.enable'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can change the credential of a registry',
    {
      tag: ['@scenario', '@sc:registry.edit-credential'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can add a namespace and choose the projects that use it',
    {
      tag: ['@scenario', '@sc:registry.create-namespace'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a namespace',
    {
      tag: ['@scenario', '@sc:registry.delete-namespace'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can delete a registry server',
    {
      tag: ['@scenario', '@sc:registry.delete'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
