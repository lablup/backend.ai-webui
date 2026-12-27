// Scenario tests of the Chat feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('Chat scenarios', { tag: ['@chat'] }, () => {
  test.fixme(
    'A user can pick a deployment, send a message and get an answer',
    {
      tag: ['@scenario', '@sc:chat.send'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can send a message with a file attached',
    {
      tag: ['@scenario', '@sc:chat.attach-file'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can send one input to several chats and compare the answers',
    {
      tag: ['@scenario', '@sc:chat.compare'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the model parameters and send a message',
    {
      tag: ['@scenario', '@sc:chat.edit-parameters'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can reopen a past chat',
    {
      tag: ['@scenario', '@sc:chat.open-history'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can rename a chat',
    {
      tag: ['@scenario', '@sc:chat.rename'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete a chat history',
    {
      tag: ['@scenario', '@sc:chat.delete'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user sees why a connection failed',
    {
      tag: ['@scenario', '@sc:chat.connection-error'],
      annotation: [
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
