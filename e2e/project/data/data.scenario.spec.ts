// Scenario tests of the Data feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Data scenarios', { tag: ['@data'] }, () => {
  test.fixme(
    'A user can create a folder in a project',
    {
      tag: ['@scenario', '@sc:data.create'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a folder in the personal project',
    {
      tag: ['@scenario', '@sc:data.create-personal'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create an auto mount folder',
    {
      tag: ['@scenario', '@sc:data.create-auto-mount'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can add, change and remove the auto mount of a folder',
    {
      tag: ['@scenario', '@sc:data.edit-auto-mount'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can find folders by type and name',
    {
      tag: ['@scenario', '@sc:data.list'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can rename a folder',
    {
      tag: ['@scenario', '@sc:data.rename'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can edit the labels of a folder',
    {
      tag: ['@scenario', '@sc:data.edit-labels'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the default mount permission of a folder',
    {
      tag: ['@scenario', '@sc:data.edit-default-permission'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can invite another user to a folder',
    {
      tag: ['@scenario', '@sc:data.invite'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can accept an invitation and sees the shared folder in the list',
    {
      tag: ['@scenario', '@sc:data.accept-invitation'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can decline an invitation',
    {
      tag: ['@scenario', '@sc:data.decline-invitation'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the mount permission of a user a folder is shared with',
    {
      tag: ['@scenario', '@sc:data.edit-share-permission'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can stop sharing a folder and cancel a sent invitation',
    {
      tag: ['@scenario', '@sc:data.stop-sharing'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can leave a folder shared with them',
    {
      tag: ['@scenario', '@sc:data.leave-shared'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can share a folder with a project',
    {
      tag: ['@scenario', '@sc:data.share-project'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        {
          type: 'fixme',
          description:
            'Cannot run: The v2 folder list does not show project shared folders.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can move a folder to the trash and restore it',
    {
      tag: ['@scenario', '@sc:data.trash-restore'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can permanently delete a folder',
    {
      tag: ['@scenario', '@sc:data.purge'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the information and audit log of a folder',
    {
      tag: ['@scenario', '@sc:data.view-detail'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a directory and a file in a folder',
    {
      tag: ['@scenario', '@sc:data.create-file'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        {
          type: 'fixme',
          description: 'Cannot run: File operations are turned off on v2.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can upload a file',
    {
      tag: ['@scenario', '@sc:data.upload-file'],
      annotation: [
        { type: 'route', description: '/project/:projectName/data' },
        {
          type: 'fixme',
          description: 'Cannot run: File operations are turned off on v2.',
        },
      ],
    },
    async () => {},
  );
});
