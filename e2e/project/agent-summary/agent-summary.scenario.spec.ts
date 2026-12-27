// Scenario tests of the Agent summary feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect as baseExpect } from '@playwright/test';

// The pages read the server after they open, which takes more than the
// default 5 seconds when the stack is busy.
const expect = baseExpect.configure({ timeout: 30_000 });

test.describe('Agent summary scenarios', { tag: ['@agent-summary'] }, () => {
  test(
    'A user can view the agent summary',
    {
      tag: ['@scenario', '@sc:agent-summary.view'],
      annotation: [
        { type: 'route', description: '/project/:projectName/agent-summary' },
      ],
    },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      const { adminAgents } = await apiGql<{
        adminAgents: {
          items: {
            name: string;
            architecture: string;
            status: string;
            resources: { slotName: string; capacity: string }[];
            resourceGroup: { name: string };
          }[];
        };
      }>(
        `{ adminAgents { items {
             name architecture status
             resources { slotName capacity }
             resourceGroup { name } } } }`,
      );
      const agent = adminAgents.items.find((item) => item.status === 'ALIVE')!;

      await navigateTo(page, 'project/default/agent-summary');
      const row = page.getByRole('row').filter({ hasText: agent.name });
      await expect(row).toContainText(agent.architecture);
      await expect(row).toContainText(agent.resourceGroup.name);
      // The CPU capacity the server reports, written after the used amount.
      const cpu = agent.resources.find((slot) => slot.slotName === 'cpu')!;
      await expect(row).toContainText(new RegExp(`/${Number(cpu.capacity)}`));
    },
  );
});
