// Scenario tests of the Admin deployment feature (rules: e2e/README.md). The
// deployments are general ones of the seed admin with no replica, so nothing is
// scheduled; a superadmin made for the test acts on them. That superadmin owns
// nothing: a user with a deployment record can never be purged.
import { resolveE2EParts } from '../../e2e-parts';
import {
  domainId,
  newPassword,
  removeUser,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { imageId } from '../../utils/scenario-project';
import {
  loginAsCreatedAccount,
  navigateTo,
  userInfo,
} from '../../utils/test-util';
import { clickRowAction } from '../../utils/user-profile-util';
import { expect, type Page } from '@playwright/test';

const LIST = { type: 'route', description: '/admin/deployments' };

type Cleanup = (remove: () => Promise<unknown>) => void;

type ServerDeployment = {
  entityId: string;
  name: string;
  state: string;
  desiredState: string | null;
  tags: string[];
};

async function findDeployment(
  id: string,
): Promise<ServerDeployment | undefined> {
  const { adminDeployments } = await apiGql<{
    adminDeployments: { items: ServerDeployment[] };
  }>(
    `query ($id: UUID!) {
       adminDeployments(filter: { entityId: { equals: $id } }, limit: 1) {
         items { entityId name state desiredState tags }
       }
     }`,
    { id },
  );
  return adminDeployments.items[0];
}

const deploymentIdByName = async (name: string) =>
  (
    await apiGql<{ adminDeployments: { items: { entityId: string }[] } }>(
      `query ($name: String!) {
         adminDeployments(filter: { name: { equals: $name } }, limit: 1) {
           items { entityId }
         }
       }`,
      { name },
    )
  ).adminDeployments.items[0]?.entityId;

async function removeDeployment(id: string) {
  const deployment = await findDeployment(id);
  if (!deployment) return;
  if (deployment.desiredState !== 'TERMINATED') {
    await apiGql(
      `mutation ($id: UUID!) { terminateDeployment(id: $id) { entityId } }`,
      { id },
    );
  }
  await expect
    .poll(async () => (await findDeployment(id))?.state ?? 'TERMINATED', {
      timeout: 60_000,
    })
    .toBe('TERMINATED');
}

/** The `default` project, its `default` resource group and a ready image. */
async function deploymentParts() {
  const { myProjects } = await apiGql<{
    myProjects: { items: { entityId: string; name: string }[] };
  }>(`{ myProjects { items { entityId name } } }`);
  const projectId = myProjects.items.find(
    (p) => p.name === 'default',
  )!.entityId;
  const { scopedResourceGroups } = await apiGql<{
    scopedResourceGroups: { items: { entityId: string; name: string }[] };
  }>(
    `query ($projectIds: [UUID!]) {
       scopedResourceGroups(scope: { projectIds: $projectIds }, limit: 100) {
         items { entityId name }
       }
     }`,
    { projectIds: [projectId] },
  );
  return {
    projectId,
    resourceGroupId: scopedResourceGroups.items.find(
      (group) => group.name === 'default',
    )!.entityId,
    imageId: await imageId(),
  };
}

/** A superadmin of this test, who is not the owner of the deployments. */
async function createOtherAdmin(cleanup: Cleanup) {
  const username = uniqueName('dep-admin');
  const email = `${username}@example.com`;
  const password = newPassword();
  cleanup(() => removeUser(email));
  await apiGql(
    `mutation ($input: CreateUserInput!) {
       createUser(input: $input) { entityId }
     }`,
    {
      input: {
        domainId: await domainId(),
        email,
        username,
        password,
        role: 'SUPERADMIN',
        needPasswordChange: false,
      },
    },
  );
  return { email, password };
}

/** A deployment of the seed admin. */
async function createDeployment(cleanup: Cleanup) {
  const { projectId, resourceGroupId, imageId } = await deploymentParts();
  const name = uniqueName('dep');
  // By name until the id is known; a test may rename it later.
  let id: string | undefined;
  cleanup(async () => {
    const made = id ?? (await deploymentIdByName(name));
    if (made) await removeDeployment(made);
  });
  const { createDeployment: created } = await apiGql<{
    createDeployment: { entityId: string };
  }>(
    `mutation ($input: CreateDeploymentInput!) {
       createDeployment(input: $input) { entityId }
     }`,
    {
      input: {
        projectId,
        resourceGroupId,
        name,
        replicaCount: 0,
        initialRevision: {
          imageId,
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
  id = created.entityId;
  return { entityId: created.entityId, name };
}

const setLabel = (id: string, key: string, value: string) =>
  apiGql(
    `mutation ($input: SetEntityLabelInput!) {
       setEntityLabel(input: $input) { fieldId }
     }`,
    { input: { target: { type: 'deployment', id }, key, value } },
  );

const rowOf = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: name });

/** The general deployments with no replica, narrowed by `filter`. */
/** Opens the list and waits for its table: the page load can outlast `expect`. */
const openList = async (page: Page, filter: Record<string, unknown> = {}) => {
  await navigateTo(
    page,
    `admin/deployments?${new URLSearchParams({
      kind: 'general',
      filter: JSON.stringify({
        desiredState: { equals: 'READY' },
        replicaCount: { equals: 0 },
        ...filter,
      }),
    })}`,
  );
  await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 });
};

/** Opens the list of filter fields of the search bar and picks `field`. */
async function pickFilterField(page: Page, field: string) {
  const searchBar = page.getByRole('combobox', { name: 'Search filters' });
  const fields = page.getByRole('listbox', { name: 'Search results' });
  // A committed condition leaves the list open, where a click would close it.
  await expect(async () => {
    if (!(await fields.isVisible())) {
      await searchBar.focus();
      await searchBar.press('ArrowDown');
    }
    await expect(fields).toBeVisible({ timeout: 2000 });
  }).toPass();
  await fields.getByRole('option', { name: field, exact: true }).click();
}

const applyCondition = async (page: Page) => {
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('listbox', { name: 'Search results' }),
  ).toBeHidden();
};

test.describe(
  'Admin deployment scenarios',
  { tag: ['@admin-deployment'] },
  () => {
    test.skip(
      !resolveE2EParts(process.env.E2E_PART).includes('admin'),
      'makes users and deployments; runs only with E2E_PART=admin',
    );

    test(
      'Admin can find any deployment by owner and label',
      {
        tag: ['@scenario', '@sc:admin-deployment.list'],
        annotation: LIST,
      },
      async ({ page, request, cleanup }) => {
        const viewer = await createOtherAdmin(cleanup);
        const deployment = await createDeployment(cleanup);
        const otherValue = await createDeployment(cleanup);
        const otherKey = await createDeployment(cleanup);
        const key = uniqueName('label');
        await setLabel(deployment.entityId, key, 'alpha');
        await setLabel(otherValue.entityId, key, 'beta');
        await setLabel(otherKey.entityId, uniqueName('label'), 'alpha');
        const filterByOwner = async (email: string) => {
          await openList(page);
          await pickFilterField(page, 'Owner');
          await page
            .getByRole('combobox', { name: 'Owner', exact: true })
            .click();
          await page
            .getByRole('combobox', { name: 'Search options' })
            .fill(email);
          await page.getByRole('option', { name: email, exact: true }).click();
          await applyCondition(page);
        };

        await loginAsCreatedAccount(
          page,
          request,
          viewer.email,
          viewer.password,
        );
        // The viewer owns no deployment.
        await filterByOwner(viewer.email);
        await expect(
          page.getByRole('heading', { name: 'No data to display' }),
        ).toBeVisible();
        await filterByOwner(userInfo.admin.email);
        await expect(rowOf(page, deployment.name)).toBeVisible();
        await expect(rowOf(page, otherValue.name)).toBeVisible();
        await expect(rowOf(page, otherKey.name)).toBeVisible();

        await pickFilterField(page, 'Label key');
        await page.getByRole('textbox', { name: 'Value' }).fill(key);
        await applyCondition(page);
        await pickFilterField(page, 'Label value');
        await page.getByRole('textbox', { name: 'Value' }).fill('alpha');
        await applyCondition(page);

        await expect(rowOf(page, otherValue.name)).toHaveCount(0);
        await expect(rowOf(page, otherKey.name)).toHaveCount(0);
        await expect(rowOf(page, deployment.name)).toContainText(
          userInfo.admin.email,
        );
        await expect(rowOf(page, deployment.name)).toContainText(key);
      },
    );

    test(
      "Admin can edit another user's deployment",
      {
        tag: ['@scenario', '@sc:admin-deployment.edit'],
        annotation: [
          { type: 'route', description: '/admin/deployments/:deploymentId' },
        ],
      },
      async ({ page, request, cleanup }) => {
        const viewer = await createOtherAdmin(cleanup);
        const deployment = await createDeployment(cleanup);
        const renamed = uniqueName('dep-renamed');

        await loginAsCreatedAccount(
          page,
          request,
          viewer.email,
          viewer.password,
        );
        await navigateTo(page, `admin/deployments/${deployment.entityId}`);
        await expect(
          page.getByRole('heading', { name: deployment.name }),
          // The first load of the app and the page.
        ).toBeVisible({ timeout: 20_000 });
        await page.getByRole('button', { name: 'Edit', exact: true }).click();
        const modal = page.getByRole('dialog', { name: 'Edit Deployment' });
        const name = modal.getByRole('textbox', {
          name: 'Deployment Name',
          exact: true,
        });
        await expect(name).toHaveValue(deployment.name);
        await name.fill(renamed);
        const tags = modal.getByRole('combobox', { name: 'Tags' });
        await tags.fill('e2e-edited');
        await tags.press('Enter');
        await modal.getByRole('button', { name: 'Save' }).click();

        await expect(
          page
            .getByRole('region', { name: 'Notifications' })
            .getByText('Deployment has been updated.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(
          page.getByRole('heading', { name: renamed }),
        ).toBeVisible();
        expect(await findDeployment(deployment.entityId)).toMatchObject({
          name: renamed,
          tags: ['e2e-edited'],
        });
      },
    );

    test(
      "Admin can delete another user's deployment",
      {
        tag: ['@scenario', '@sc:admin-deployment.delete'],
        annotation: LIST,
      },
      async ({ page, request, cleanup }) => {
        const viewer = await createOtherAdmin(cleanup);
        const deployment = await createDeployment(cleanup);

        await loginAsCreatedAccount(
          page,
          request,
          viewer.email,
          viewer.password,
        );
        await openList(page, { name: { equals: deployment.name } });
        await clickRowAction(
          page,
          rowOf(page, deployment.name),
          'Delete Deployment',
        );
        const modal = page
          .getByRole('dialog')
          .or(page.getByRole('alertdialog'))
          .filter({ hasText: deployment.name });
        await modal.getByRole('textbox').fill(deployment.name);
        await modal
          .getByRole('button', { name: 'Delete', exact: true })
          .click();

        await expect(
          page
            .getByRole('region', { name: 'Notifications' })
            .getByText('Deployment is being terminated.'),
        ).toBeVisible({ timeout: 20_000 });
        await expect(rowOf(page, deployment.name)).toHaveCount(0);
        await expect
          .poll(
            async () => (await findDeployment(deployment.entityId))?.state,
            { timeout: 60_000 },
          )
          .toBe('TERMINATED');
      },
    );
  },
);
