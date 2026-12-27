// Scenario tests of the Session feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Session scenarios', { tag: ['@session'] }, () => {
  test.fixme(
    'A user can create an interactive session that reaches running',
    {
      tag: ['@scenario', '@sc:session.create-interactive'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a batch session that becomes completed when it ends',
    {
      tag: ['@scenario', '@sc:session.create-batch'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create several sessions with the same settings',
    {
      tag: ['@scenario', '@sc:session.create-multiple'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a session with a chosen cluster size and mode',
    {
      tag: ['@scenario', '@sc:session.create-cluster'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a session with a resource preset',
    {
      tag: ['@scenario', '@sc:session.create-with-preset'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a session with a data folder mounted',
    {
      tag: ['@scenario', '@sc:session.create-with-folder'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a session with the settings of a recent one',
    {
      tag: ['@scenario', '@sc:session.create-from-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user over the resource limit cannot create a session and sees why',
    {
      tag: ['@scenario', '@sc:session.create-over-limit'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can create a session that starts after another one ends',
    {
      tag: ['@scenario', '@sc:session.create-dependent'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session/start' },
        { type: 'route', description: '/project/:projectName/session' },
        {
          type: 'fixme',
          description:
            'Cannot run: The v2 session launcher has no dependency input.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can find sessions by type, status and name',
    {
      tag: ['@scenario', '@sc:session.list'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view a session detail from the list',
    {
      tag: ['@scenario', '@sc:session.view-detail'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the audit log on the session page',
    {
      tag: ['@scenario', '@sc:session.view-page'],
      annotation: [
        {
          type: 'route',
          description: '/project/:projectName/session/:sessionId',
        },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can see why a session is waiting in its scheduling history',
    {
      tag: ['@scenario', '@sc:session.view-scheduling-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can view the container log of a session',
    {
      tag: ['@scenario', '@sc:session.view-logs'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        {
          type: 'fixme',
          description: 'Cannot run: v2 returns an empty log body.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can rename a session',
    {
      tag: ['@scenario', '@sc:session.rename'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can stop their session and start it again',
    {
      tag: ['@scenario', '@sc:session.stop-start'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the priority of their pending session',
    {
      tag: ['@scenario', '@sc:session.change-priority'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can see their running sessions in the session monitor',
    {
      tag: ['@scenario', '@sc:session.monitor'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can terminate a session and find it in the finished list',
    {
      tag: ['@scenario', '@sc:session.terminate'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can force terminate a session that does not end',
    {
      tag: ['@scenario', '@sc:session.force-terminate'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can open an app such as a terminal or Jupyter from a session',
    {
      tag: ['@scenario', '@sc:session.launch-app'],
      annotation: [
        { type: 'route', description: '/project/:projectName/session' },
        {
          type: 'fixme',
          description: 'Cannot run: The app button is disabled on v2.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can open an app directly from a token address',
    {
      tag: ['@scenario', '@sc:session.launch-app-link'],
      annotation: [
        { type: 'route', description: '/applauncher' },
        {
          type: 'fixme',
          description: 'Cannot run: Apps cannot be opened on v2.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can open an app directly from an education address',
    {
      tag: ['@scenario', '@sc:session.launch-edu-app-link'],
      annotation: [
        { type: 'route', description: '/edu-applauncher' },
        {
          type: 'fixme',
          description: 'Cannot run: Apps cannot be opened on v2.',
        },
      ],
    },
    async () => {},
  );
});
