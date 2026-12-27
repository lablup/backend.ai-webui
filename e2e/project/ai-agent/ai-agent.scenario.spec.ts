// Scenario tests of the AI agent feature (rules: e2e/README.md).
import { test } from '@playwright/test';

test.describe('AI agent scenarios', { tag: ['@ai-agent'] }, () => {
  test.fixme(
    'A user can create an AI agent',
    {
      tag: ['@scenario', '@sc:ai-agent.create'],
      annotation: [
        { type: 'route', description: '/project/:projectName/ai-agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can edit an AI agent',
    {
      tag: ['@scenario', '@sc:ai-agent.edit'],
      annotation: [
        { type: 'route', description: '/project/:projectName/ai-agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can delete an AI agent',
    {
      tag: ['@scenario', '@sc:ai-agent.delete'],
      annotation: [
        { type: 'route', description: '/project/:projectName/ai-agent' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can open a chat with an AI agent',
    {
      tag: ['@scenario', '@sc:ai-agent.open-chat'],
      annotation: [
        { type: 'route', description: '/project/:projectName/ai-agent' },
        { type: 'route', description: '/project/:projectName/chat' },
        { type: 'fixme', description: 'Not written yet' },
      ],
    },
    async () => {},
  );
});
