// Scenario tests of the Project deployment feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  type Cleanup,
  createProjectWithAdmin,
  imageId,
  listUrl,
  resourceGroupId,
  signIn,
  uniqueName,
} from '../../utils/scenario-project';
import { navigateTo } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const deploymentOf = async (id: string) => {
  const { deployment } = await apiGql<{
    deployment: { name: string; state: string; desiredState: string | null };
  }>(`query ($id: UUID!) { deployment(id: $id) { name state desiredState } }`, {
    id,
  });
  return deployment;
};

const isStopped = async (id: string) => {
  const { state, desiredState } = await deploymentOf(id);
  return [state, desiredState].some((value) =>
    ['TERMINATING', 'TERMINATED', 'DESTROYING', 'DESTROYED'].includes(
      value ?? '',
    ),
  );
};

/**
 * A project with an admin, and a deployment the superadmin made in it. No
 * replica, so it takes no resources.
 */
const prepare = async (cleanup: Cleanup, label: string) => {
  const { admin, project } = await createProjectWithAdmin(cleanup, label);
  const name = uniqueName(label);
  const { createDeployment } = await apiGql<{
    createDeployment: { entityId: string };
  }>(
    `mutation ($input: CreateDeploymentInput!) {
       createDeployment(input: $input) { entityId }
     }`,
    {
      input: {
        projectId: project.entityId,
        resourceGroupId: await resourceGroupId(),
        name,
        replicaCount: 0,
        initialRevision: {
          imageId: await imageId(),
          clusterMode: 'SINGLE_NODE',
          clusterSize: 1,
          resourceSlots: [
            { slotName: 'cpu', quantity: '1' },
            { slotName: 'mem', quantity: '268435456' },
          ],
        },
      },
    },
  );
  const id = createDeployment.entityId;
  cleanup(async () => {
    if (await isStopped(id)) return;
    await apiGql(
      `mutation ($id: UUID!) { terminateDeployment(id: $id) { entityId } }`,
      { id },
    );
  });
  return { admin, project, name, id };
};

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const deploymentList = (page: Page, project: string, name: string) =>
  navigateTo(
    page,
    listUrl(`project/${project}/admin/deployments`, {
      tab: 'general',
      // No replicas are asked for, so it is a paused one.
      statusCategory: 'paused',
      filter: { name: { equals: name } },
    }),
  );

test.describe(
  'Project deployment scenarios',
  { tag: ['@project-deployment'] },
  () => {
    test(
      "A project admin can view another member's deployment",
      {
        tag: ['@scenario', '@sc:project-deployment.view-detail'],
        annotation: [
          {
            type: 'route',
            description:
              '/project/:projectName/admin/deployments/:deploymentId',
          },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project, name, id } = await prepare(cleanup, 'pdv');
        await signIn(page, request, admin);
        await deploymentList(page, project.name, name);
        await rowOf(page, name).getByText(name, { exact: true }).click();

        await expect(page).toHaveURL(new RegExp(`/admin/deployments/${id}`));
        const main = page.getByRole('main');
        await expect(
          main.getByRole('heading', { name, exact: true }),
        ).toBeVisible();
        // The revision it was created with is the current one.
        await main
          .getByRole('button', { name: 'Revision', exact: true })
          .click();
        await expect(
          main.getByRole('row').filter({ hasText: 'SINGLE_NODE / 1' }),
        ).toContainText('Current');
      },
    );

    test(
      "A project admin can edit another member's deployment",
      {
        tag: ['@scenario', '@sc:project-deployment.edit'],
        annotation: [
          {
            type: 'route',
            description:
              '/project/:projectName/admin/deployments/:deploymentId',
          },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project, name, id } = await prepare(cleanup, 'pde');
        const renamed = `${name}-renamed`;
        await signIn(page, request, admin);
        await navigateTo(
          page,
          `project/${project.name}/admin/deployments/${id}`,
        );

        await page
          .getByRole('main')
          .getByRole('button', { name: 'Edit', exact: true })
          .click();
        const dialog = page.getByRole('dialog', { name: 'Edit Deployment' });
        await dialog
          .getByRole('textbox', { name: 'Deployment Name' })
          .fill(renamed);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(dialog).toBeHidden();

        await expect(
          page.getByRole('heading', { name: renamed, exact: true }),
        ).toBeVisible();
        expect((await deploymentOf(id)).name).toBe(renamed);
      },
    );

    test(
      "A project admin can delete another member's deployment",
      {
        tag: ['@scenario', '@sc:project-deployment.delete'],
        annotation: [
          {
            type: 'route',
            description: '/project/:projectName/admin/deployments',
          },
        ],
      },
      async ({ page, request, cleanup }) => {
        const { admin, project, name, id } = await prepare(cleanup, 'pdd');
        await signIn(page, request, admin);
        await deploymentList(page, project.name, name);

        const row = rowOf(page, name);
        await row.hover();
        await row
          .getByRole('button', { name: 'Delete Deployment', exact: true })
          .click();
        const dialog = page.getByRole('dialog', { name: 'Delete Deployment' });
        await dialog.getByRole('textbox').fill(name);
        await dialog
          .getByRole('button', { name: 'Delete', exact: true })
          .click();

        await expect(dialog).toBeHidden();
        await expect.poll(() => isStopped(id)).toBe(true);
        await page
          .getByRole('button', { name: 'Refresh', exact: true })
          .click();
        await expect(row).toHaveCount(0);
      },
    );
  },
);
