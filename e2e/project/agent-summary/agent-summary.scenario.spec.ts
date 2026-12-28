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
      const { myProjects } = await apiGql<{
        myProjects: { items: { entityId: string; name: string }[] };
      }>(`{ myProjects(limit: 100) { items { entityId name } } }`);
      // The first page of the screen: the live agents of the project, by name.
      const { scopedAgents } = await apiGql<{
        scopedAgents: {
          items: {
            name: string;
            architecture: string;
            resources: { slotName: string; capacity: string }[];
            resourceGroup: { name: string };
          }[];
        };
      }>(
        `query ($scope: AgentScope!) {
           scopedAgents(
             scope: $scope
             filter: { status: { equals: ALIVE } }
             orderBy: [{ name: ASC }]
             limit: 20
           ) {
             items {
               name architecture
               resources { slotName capacity }
               resourceGroup { name }
             }
           }
         }`,
        {
          scope: {
            projectIds: [
              myProjects.items.find((p) => p.name === 'default')!.entityId,
            ],
          },
        },
      );
      const agent = scopedAgents.items[0];
      expect(
        agent,
        'the project `default` needs a live agent to show',
      ).toBeDefined();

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
