// Scenario tests of the Registry feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import {
  createProject,
  domainId,
  uniqueName,
} from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import {
  createNamespace,
  createRegistry,
  findRegistry,
  removeRegistry,
} from '../../utils/scenario-environment';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { expect, type Locator, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/environment' };

type Cleanup = (remove: () => Promise<unknown>) => void;

/** A server with one namespace, both made through the API. */
async function makeNamespace(cleanup: Cleanup) {
  const registryName = `${uniqueName('registry')}.example.test`;
  const namespace = uniqueName('namespace');
  cleanup(() => removeRegistry(registryName));
  const registryId = await createRegistry(registryName);
  const namespaceId = await createNamespace(registryId, namespace);
  return { registryName, registryId, namespace, namespaceId };
}

async function findNamespaces(registryId: string) {
  const { adminContainerRegistryNamespaces } = await apiGql<{
    adminContainerRegistryNamespaces: {
      items: {
        entityId: string;
        namespace: string;
        state: string;
        desiredState: string | null;
        projects: { items: { projectId: string }[] };
      }[];
    };
  }>(
    `query ($id: UUID!) {
       adminContainerRegistryNamespaces(
         filter: { registryId: { equals: $id }, state: { in: [READY, PURGING] } }
       ) {
         items {
           entityId namespace state desiredState
           projects { items { projectId } }
         }
       }
     }`,
    { id: registryId },
  );
  return adminContainerRegistryNamespaces.items;
}

/** The registry tab narrowed to one server. */
const openRegistry = (page: Page, registryId: string) =>
  navigateTo(page, `admin/environment?tab=registry&registryId=${registryId}`);

/** Runs a row action, which a narrow cell moves into its More menu. */
async function rowAction(page: Page, row: Locator, name: string) {
  const inline = row.getByRole('button', { name, exact: true });
  const more = row.getByRole('button', { name: 'More actions' });
  await expect(inline.or(more).first()).toBeVisible();
  if (await inline.isVisible()) {
    await inline.click();
    return;
  }
  await more.click();
  await page.getByRole('menuitem', { name, exact: true }).click();
}

/** Picks an option of a select of the dialog by its label. */
async function choose(
  page: Page,
  scope: Locator,
  label: string,
  option: string,
) {
  await scope.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option }).click();
}

test.describe('Registry scenarios', { tag: ['@registry'] }, () => {
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'changes server-global settings; runs only with E2E_PART=admin',
  );

  test(
    'Admin can add a registry server',
    { tag: ['@scenario', '@sc:registry.create'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const registryName = `${uniqueName('registry')}.example.test`;
      cleanup(() => removeRegistry(registryName));
      await navigateTo(page, 'admin/environment?tab=registry');

      await page.getByRole('button', { name: 'Add server' }).click();
      const modal = page.getByRole('dialog', { name: 'Add server' });
      await modal
        .getByRole('textbox', { name: 'Registry Name' })
        .fill(registryName);
      await modal
        .getByRole('textbox', { name: 'Registry URL' })
        .fill('http://127.0.0.1:9');
      await choose(page, modal, 'Registry Type', 'docker');
      await modal.getByRole('button', { name: 'Add' }).click();
      await expect(modal).toBeHidden();

      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'Registry successfully added.' }),
      ).toBeVisible();
      await page.getByRole('combobox', { name: 'Server' }).click();
      await expect(
        page.getByRole('option', { name: registryName }),
      ).toBeVisible();
      expect(await findRegistry(registryName)).toMatchObject({
        url: 'http://127.0.0.1:9',
        type: 'docker',
      });
    },
  );

  test(
    'Admin can edit a registry server',
    { tag: ['@scenario', '@sc:registry.edit'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const { registryName, registryId, namespace } =
        await makeNamespace(cleanup);
      await openRegistry(page, registryId);
      const row = page.getByRole('row').filter({ hasText: namespace });

      await rowAction(page, row, 'Modify server');
      const modal = page.getByRole('dialog', { name: 'Modify server' });
      await modal
        .getByRole('textbox', { name: 'Registry URL' })
        .fill('http://127.0.0.1:10');
      await modal.getByRole('button', { name: 'Save' }).click();
      await expect(modal).toBeHidden();

      await expect(row).toContainText('http://127.0.0.1:10');
      expect((await findRegistry(registryName))?.url).toBe(
        'http://127.0.0.1:10',
      );
    },
  );

  test(
    'Admin can allow or block a registry for a domain',
    { tag: ['@scenario', '@sc:registry.enable'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const { registryId, namespace, namespaceId } =
        await makeNamespace(cleanup);
      const domain = await domainId();
      const isRelated = async () => {
        const { adminDomainContainerRegistries } = await apiGql<{
          adminDomainContainerRegistries: { items: unknown[] };
        }>(
          `query ($domain: UUID!, $id: UUID!) {
             adminDomainContainerRegistries(
               filter: {
                 domainId: { equals: $domain }
                 containerRegistryId: { equals: $id }
               }
             ) { items { id } }
           }`,
          { domain, id: namespaceId },
        );
        return adminDomainContainerRegistries.items.length > 0;
      };
      cleanup(async () => {
        if (await isRelated()) {
          await apiGql(
            `mutation ($input: DomainContainerRegistryPairInput!) {
               unlinkDomainContainerRegistry(input: $input) { purgedId }
             }`,
            { input: { domainId: domain, containerRegistryId: namespaceId } },
          );
        }
      });
      await openRegistry(page, registryId);
      const enabled = page
        .getByRole('row')
        .filter({ hasText: namespace })
        .getByRole('switch', { name: 'Enabled' });
      await expect(enabled).not.toBeChecked();

      await enabled.click();
      await expect(enabled).toBeChecked();
      await expect.poll(isRelated).toBe(true);

      await enabled.click();
      await expect(enabled).not.toBeChecked();
      await expect.poll(isRelated).toBe(false);
    },
  );

  test(
    'Admin can change the credential of a registry',
    { tag: ['@scenario', '@sc:registry.edit-credential'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const { registryId, namespace } = await makeNamespace(cleanup);
      // A credential of the signed-in admin, so the cleanup can find it by name.
      const { myUser } = await apiGql<{ myUser: { entityId: string } }>(
        `{ myUser { entityId } }`,
      );
      const scope = { userId: myUser.entityId };
      const credentialName = uniqueName('credential');
      cleanup(async () => {
        const { scopedCredentials } = await apiGql<{
          scopedCredentials: { items: { entityId: string }[] };
        }>(
          `query ($scope: CredentialScope!, $name: String!) {
             scopedCredentials(
               scope: $scope
               filter: { name: { equals: $name } }
             ) { items { entityId } }
           }`,
          { scope, name: credentialName },
        );
        for (const { entityId } of scopedCredentials.items) {
          await apiGql(
            `mutation ($id: UUID!) { purgeCredential(id: $id) { entityId } }`,
            { id: entityId },
          );
        }
      });
      // Made-up values: the server is never reached with them.
      const { createCredential } = await apiGql<{
        createCredential: { entityId: string };
      }>(
        `mutation ($input: CreateCredentialInput!) {
           createCredential(input: $input) { entityId }
         }`,
        {
          input: {
            name: credentialName,
            type: 'basic',
            settings: { username: 'e2e-before' },
            secret: { password: uniqueName('secret') },
            scope,
          },
        },
      );
      await apiGql(
        `mutation ($input: CredentialContainerRegistryPairInput!) {
           linkCredentialContainerRegistry(input: $input) { credentialId }
         }`,
        {
          input: {
            credentialId: createCredential.entityId,
            containerRegistryId: registryId,
          },
        },
      );
      await openRegistry(page, registryId);
      const row = page.getByRole('row').filter({ hasText: namespace });
      await expect(row).toContainText('e2e-before');

      await rowAction(page, row, 'Modify credential');
      const modal = page.getByRole('dialog', { name: 'Modify credential' });
      await modal.getByRole('textbox', { name: 'Username' }).fill('e2e-after');
      await modal.getByLabel('Password').fill(uniqueName('secret'));
      await modal.getByRole('button', { name: 'Save' }).click();
      await expect(modal).toBeHidden();

      await expect(row).toContainText('e2e-after');
      const { containerRegistry } = await apiGql<{
        containerRegistry: {
          credentials: {
            items: {
              entityId: string;
              settings: { username: string };
              secretFields: string[];
            }[];
          };
        };
      }>(
        `query ($id: UUID!) {
           containerRegistry(id: $id) {
             credentials { items { entityId settings secretFields } }
           }
         }`,
        { id: registryId },
      );
      expect(containerRegistry.credentials.items).toEqual([
        {
          entityId: createCredential.entityId,
          settings: { username: 'e2e-after' },
          secretFields: ['password'],
        },
      ]);
    },
  );

  test(
    'Admin can add a namespace and choose the projects that use it',
    { tag: ['@scenario', '@sc:registry.create-namespace'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const registryName = `${uniqueName('registry')}.example.test`;
      const namespace = uniqueName('namespace');
      const project = await createProject(cleanup, 'project');
      cleanup(() => removeRegistry(registryName));
      const registryId = await createRegistry(registryName);
      await openRegistry(page, registryId);

      await page.getByRole('button', { name: 'Add namespace' }).click();
      const modal = page.getByRole('dialog', { name: 'Add namespace' });
      await modal.getByRole('button', { name: /^Server/ }).click();
      await page.getByRole('option', { name: registryName }).click();
      await modal.getByRole('textbox', { name: 'Namespace' }).fill(namespace);
      await modal.getByRole('combobox', { name: 'Allowed Projects' }).click();
      await page.keyboard.type(project.name);
      await page.getByRole('option', { name: project.name }).click();
      await page.keyboard.press('Escape');
      await modal.getByRole('button', { name: 'Add' }).click();
      await expect(modal).toBeHidden();

      const row = page.getByRole('row').filter({ hasText: namespace });
      await expect(row).toContainText(project.name);
      const created = await findNamespaces(registryId);
      expect(created.map((item) => item.namespace)).toEqual([namespace]);
      expect(created[0].projects.items).toEqual([
        { projectId: project.entityId },
      ]);
    },
  );

  test(
    'Admin can delete a namespace',
    { tag: ['@scenario', '@sc:registry.delete-namespace'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const { registryName, registryId, namespace } =
        await makeNamespace(cleanup);
      await openRegistry(page, registryId);
      const row = page.getByRole('row').filter({ hasText: namespace });

      await rowAction(page, row, 'Delete');
      const modal = page.getByRole('dialog');
      const confirm = modal.getByRole('button', { name: 'Delete' });
      await expect(confirm).toBeDisabled();
      await modal.getByRole('textbox').fill(`${registryName}/${namespace}`);
      await confirm.click();

      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'Requested deletion of the registry.' }),
      ).toBeVisible();
      // The worker removes the row later.
      await expect(row).toHaveCount(0, { timeout: 30_000 });
      expect(await findNamespaces(registryId)).toEqual([]);
      expect(await findRegistry(registryName)).toBeDefined();
    },
  );

  test(
    'Admin can delete a registry server',
    { tag: ['@scenario', '@sc:registry.delete'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const { registryName, registryId, namespace } =
        await makeNamespace(cleanup);
      await openRegistry(page, registryId);
      const row = page.getByRole('row').filter({ hasText: namespace });

      await rowAction(page, row, 'Delete server');
      const modal = page.getByRole('dialog');
      const confirm = modal.getByRole('button', { name: 'Delete' });
      await expect(confirm).toBeDisabled();
      await modal.getByRole('textbox').fill(registryName);
      await confirm.click();

      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'Requested deletion of the registry.' }),
      ).toBeVisible();
      await expect(row).toHaveCount(0, { timeout: 30_000 });
      await expect
        .poll(() => findRegistry(registryName), { timeout: 30_000 })
        .toBeUndefined();
    },
  );
});
