// Scenario tests of the Header feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Header scenarios', { tag: ['@header'] }, () => {
  test.fixme(
    'A user can switch the project from the header',
    {
      tag: ['@scenario', '@sc:header.switch-project'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the notification list',
    {
      tag: ['@scenario', '@sc:header.view-notifications'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can switch between the light and dark themes',
    {
      tag: ['@scenario', '@sc:header.change-theme'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the product information, terms and privacy policy',
    {
      tag: ['@scenario', '@sc:header.view-about'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the download list',
    {
      tag: ['@scenario', '@sc:header.view-downloads'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
