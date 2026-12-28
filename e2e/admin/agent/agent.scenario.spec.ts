// Scenario tests of the Agent feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  adminPartOnly,
  createResourceGroup,
  toast,
} from '../../utils/scenario-infra';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const AGENTS = { type: 'route', description: '/admin/agent' };

type Agent = {
  entityId: string;
  name: string;
  schedulable: boolean;
  resourceGroupId: string;
  resourceGroup: { name: string };
};

const AGENT_FIELDS =
  'entityId name schedulable resourceGroupId resourceGroup { name }';

async function liveAgents() {
  const { adminAgents } = await apiGql<{ adminAgents: { items: Agent[] } }>(
    `{ adminAgents(filter: { status: { equals: ALIVE } }, limit: 100) {
         items { ${AGENT_FIELDS} }
       } }`,
  );
  return adminAgents.items;
}

/** A live agent outside the default resource group, the one the tests change. */
async function changeableAgent() {
  const agent = (await liveAgents()).find(
    (a) => a.resourceGroup.name !== 'default',
  );
  if (!agent) throw new Error('no live agent outside the default group');
  return agent;
}

async function findAgent(name: string) {
  const { adminAgents } = await apiGql<{ adminAgents: { items: Agent[] } }>(
    `query ($filter: AdminAgentFilter) {
       adminAgents(filter: $filter, limit: 1) { items { ${AGENT_FIELDS} } }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminAgents.items[0];
}

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

/** The agent list narrowed to one name, so the row is on its first page. */
const openAgentList = (page: Page, name: string) =>
  navigateTo(
    page,
    `admin/agent?${new URLSearchParams({
      filter: JSON.stringify({ name: { equals: name } }),
    })}`,
  );

async function openAgent(page: Page, name: string) {
  await rowOf(page, name).getByText(name, { exact: true }).click();
  const drawer = page.getByRole('dialog').filter({ hasText: 'Agent Info' });
  await expect(drawer).toBeVisible();
  return drawer;
}

const setSchedulable = (id: string, schedulable: boolean) =>
  apiGql(
    `mutation ($id: UUID!, $input: UpdateAgentInput!) {
       updateAgent(id: $id, input: $input) { entityId }
     }`,
    { id, input: { schedulable } },
  );

const moveAgent = (id: string, resourceGroupId: string) =>
  apiGql(
    `mutation ($id: UUID!, $input: UpdateAgentResourceGroupInput!) {
       updateAgentResourceGroup(id: $id, input: $input) {
         agent { entityId }
       }
     }`,
    { id, input: { resourceGroupId } },
  );

test.describe('Agent scenarios', { tag: ['@agent'] }, () => {
  // The tests below change the same agent.
  test.describe.configure({ mode: 'default' });

  test.beforeEach(async ({ page, request }) => {
    await suppressAdminViewSwitchTour(page);
    await loginAsAdmin(page, request);
  });

  test(
    'Admin can view agents by status and open one',
    {
      tag: ['@scenario', '@sc:agent.view-detail'],
      annotation: [AGENTS],
    },
    async ({ page }) => {
      const [agent] = await liveAgents();
      await openAgentList(page, agent.name);

      await expect(rowOf(page, agent.name)).toBeVisible();
      await page.getByRole('radio', { name: 'Inactive' }).click();
      await expect(rowOf(page, agent.name)).toBeHidden();
      await page.getByRole('radio', { name: 'Connected' }).click();

      const drawer = await openAgent(page, agent.name);
      await expect(drawer).toContainText(agent.name);
      await expect(drawer).toContainText(agent.resourceGroup.name);
      await expect(
        drawer.getByRole('button', { name: 'Resources' }),
      ).toBeVisible();
      await expect(
        drawer.getByRole('button', { name: 'Sessions' }),
      ).toBeVisible();
    },
  );

  test(
    'Admin can change the scheduling settings of an agent',
    {
      tag: ['@scenario', '@sc:agent.edit-settings'],
      annotation: [AGENTS],
    },
    async ({ page, cleanup }) => {
      adminPartOnly();
      const agent = await changeableAgent();
      cleanup(async () => {
        await setSchedulable(agent.entityId, agent.schedulable);
        expect((await findAgent(agent.name)).schedulable).toBe(
          agent.schedulable,
        );
      });
      await setSchedulable(agent.entityId, true);
      await openAgentList(page, agent.name);

      const drawer = await openAgent(page, agent.name);
      await drawer
        .getByRole('button', { name: 'Settings', exact: true })
        .click();
      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Agent Settings' });
      const schedulable = modal.getByRole('switch', { name: 'Schedulable' });
      await expect(schedulable).toBeChecked();
      await schedulable.click();
      await modal.getByRole('button', { name: 'OK', exact: true }).click();
      await expect(toast(page, 'Agent Setting Updated.')).toBeVisible();
      await expect(modal).toBeHidden();
      expect((await findAgent(agent.name)).schedulable).toBe(false);

      await drawer
        .getByRole('button', { name: 'Settings', exact: true })
        .click();
      await expect(schedulable).not.toBeChecked();
    },
  );

  test.fixme(
    'Admin can move an agent to another resource group',
    {
      tag: ['@scenario', '@sc:agent.move-resource-group'],
      annotation: [
        AGENTS,
        {
          type: 'fixme',
          description:
            'The resource group of every agent of this cluster follows a label ' +
            'of its node, so the server refuses the move ' +
            '(`agent_update_conflict`). The page reads that code as sessions ' +
            'holding the agent and offers to end them.',
        },
      ],
    },
    async ({ page, cleanup }) => {
      adminPartOnly();
      const agent = await changeableAgent();
      const group = await createResourceGroup(cleanup, 'move');
      // Registered after the group, so it runs before the purge.
      cleanup(async () => {
        const current = await findAgent(agent.name);
        if (current.resourceGroupId !== agent.resourceGroupId) {
          await moveAgent(agent.entityId, agent.resourceGroupId);
        }
      });
      await navigateTo(page, 'admin/agent');

      const drawer = await openAgent(page, agent.name);
      await drawer.getByRole('button', { name: 'Move Resource Group' }).click();
      const modal = page
        .getByRole('dialog')
        .filter({ hasText: 'Move Resource Group' });
      await modal.getByRole('combobox', { name: 'Resource Group' }).click();
      await page.getByRole('option', { name: group.name }).click();
      await modal.getByRole('button', { name: 'Move', exact: true }).click();
      await expect(toast(page, 'Agent moved.')).toBeVisible();

      expect((await findAgent(agent.name)).resourceGroupId).toBe(
        group.entityId,
      );
      await expect(drawer).toContainText(group.name);
    },
  );
});
