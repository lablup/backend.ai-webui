// Scenario tests of the Dashboard feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Dashboard scenarios', { tag: ['@dashboard'] }, () => {
  test.fixme(
    'A user can view their resource usage and session summary',
    {
      tag: ['@scenario', '@sc:dashboard.view'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can remove, add and reset dashboard panels',
    {
      tag: ['@scenario', '@sc:dashboard.edit-panels'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can add a custom panel',
    {
      tag: ['@scenario', '@sc:dashboard.create-custom-panel'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can edit a custom panel',
    {
      tag: ['@scenario', '@sc:dashboard.edit-custom-panel'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete a custom panel',
    {
      tag: ['@scenario', '@sc:dashboard.delete-custom-panel'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the auto refresh interval and the period',
    {
      tag: ['@scenario', '@sc:dashboard.change-refresh'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can go from a panel to the session list and a session detail',
    {
      tag: ['@scenario', '@sc:dashboard.open-detail'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can open session, folder and deployment creation from the start cards',
    {
      tag: ['@scenario', '@sc:dashboard.open-start-cards'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/data' },
        { type: 'route', description: '/project/:projectName/deployments' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can import a notebook, GitHub or GitLab repository by its address',
    {
      tag: ['@scenario', '@sc:dashboard.import-repository'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can turn on the Hugging Face import tab and open it',
    {
      tag: ['@scenario', '@sc:dashboard.enable-huggingface'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
