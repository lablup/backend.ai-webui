// Scenario tests of the Image feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Image scenarios', { tag: ['@image'] }, () => {
  test.fixme(
    'Admin can find images by name, status and project',
    {
      tag: ['@scenario', '@sc:image.list'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit the resource limits of an image',
    {
      tag: ['@scenario', '@sc:image.edit-resource-limit'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can edit the apps of an image',
    {
      tag: ['@scenario', '@sc:image.edit-apps'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can register a registry image by its address',
    {
      tag: ['@scenario', '@sc:image.import'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'Admin can install an image',
    {
      tag: ['@scenario', '@sc:image.install'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        {
          type: 'fixme',
          description: 'Cannot run: v2 has no image installation.',
        },
      ],
    },
    async () => {},
  );
});
