// Scenario tests of the Image feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import { createProject, uniqueName } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import {
  createNamespace,
  createRegistry,
  createScannedImages,
  findImages,
  isLoopbackEndpoint,
  removeRegistry,
  scanNamespace,
  sizeInput,
  startRegistry,
} from '../../utils/scenario-environment';
import {
  loginAsAdmin,
  navigateTo,
  webServerEndpoint,
} from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/environment' };

/** The row of the image with this canonical name. */
const imageRow = (page: Page, name: string) =>
  page.getByRole('row').filter({ hasText: `${name}@x86_64` });

/** The image list narrowed by name through the URL the filter writes. */
const openImages = (page: Page, name: string) =>
  navigateTo(
    page,
    `admin/environment?${new URLSearchParams({
      filter: JSON.stringify({ name: { contains: name } }),
    })}`,
  );

/** Adds a name condition in the filter bar, as a user does. */
async function filterByName(page: Page, value: string) {
  const search = page
    .getByRole('group', { name: 'Search filters' })
    .getByRole('combobox')
    .first();
  await search.click();
  await page.getByRole('option', { name: 'Name', exact: true }).click();
  await page.getByRole('textbox', { name: 'Value', exact: true }).fill(value);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  // The typeahead reopens over the rows.
  await page.keyboard.press('Escape');
}

/** Adds a status condition: the value is a search box that offers on typing. */
async function filterByStatus(page: Page, status: string) {
  // With a filter set, the search input has no width until it has the focus.
  const search = page
    .getByRole('group', { name: 'Search filters' })
    .getByRole('combobox')
    .first();
  await search.focus();
  await search.pressSequentially('Image Status');
  await page.getByRole('option', { name: 'Image Status', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Value', exact: true })
    .pressSequentially(status);
  await page.getByRole('option', { name: status, exact: true }).click();
  // The typeahead reopens over the rows.
  await page.keyboard.press('Escape');
}

test.describe('Image scenarios', { tag: ['@image'] }, () => {
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'changes server-global settings; runs only with E2E_PART=admin',
  );
  test.skip(
    !isLoopbackEndpoint(webServerEndpoint),
    'the images come from a registry the test serves on 127.0.0.1, which a remote server cannot reach',
  );

  test(
    'Admin can find images by name, status and project',
    { tag: ['@scenario', '@sc:image.list'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const project = await createProject(cleanup, 'project');
      const inside = uniqueName('namespace');
      const outside = uniqueName('namespace');
      const { registryName, registryId, namespaceId } =
        await createScannedImages(cleanup, [
          { repository: `${inside}/alpha`, tag: '1' },
          { repository: `${inside}/beta`, tag: '1' },
          { repository: `${outside}/gamma`, tag: '1' },
        ]);
      await scanNamespace(await createNamespace(registryId, outside));
      await apiGql(
        `mutation ($input: ProjectContainerRegistryLinkInput!) {
           linkProjectContainerRegistry(input: $input) { projectId }
         }`,
        { input: { projectId: project.entityId, namespaceId } },
      );
      const alpha = `${registryName}/${inside}/alpha:1`;
      const beta = `${registryName}/${inside}/beta:1`;
      const gamma = `${registryName}/${outside}/gamma:1`;
      await navigateTo(page, 'admin/environment');

      // By name: the other namespace's image goes.
      await filterByName(page, inside);
      await expect(imageRow(page, alpha)).toBeVisible();
      await expect(imageRow(page, beta)).toBeVisible();
      await expect(imageRow(page, gamma)).toHaveCount(0);
      await page
        .getByRole('button', { name: /^Remove Name: contains/ })
        .click();
      await filterByName(page, registryName);
      for (const name of [alpha, beta, gamma]) {
        await expect(imageRow(page, name)).toBeVisible();
      }

      // By project: only the namespace the project may use.
      await page.getByTestId('environment-project-select').click();
      await page.keyboard.type(project.name);
      await page.getByRole('option', { name: project.name }).click();
      await expect(imageRow(page, gamma)).toHaveCount(0);
      await expect(imageRow(page, alpha)).toBeVisible();
      await expect(imageRow(page, beta)).toBeVisible();

      // By status: a deleted image shows only when asked for.
      const deleted = (await findImages(registryName)).find(
        (image) => image.name === beta,
      );
      await apiGql(
        `mutation ($id: UUID!) { deleteImage(id: $id) { entityId } }`,
        { id: deleted?.entityId },
      );
      await page.getByRole('button', { name: 'Refresh', exact: true }).click();
      await expect(imageRow(page, beta)).toHaveCount(0);
      await filterByStatus(page, 'DELETED');
      await expect(imageRow(page, beta)).toBeVisible();
      await expect(imageRow(page, alpha)).toHaveCount(0);
    },
  );

  test(
    'Admin can edit the resource limits of an image',
    { tag: ['@scenario', '@sc:image.edit-resource-limit'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const namespace = uniqueName('namespace');
      const { registryName } = await createScannedImages(cleanup, [
        {
          repository: `${namespace}/limits`,
          tag: '1',
          labels: {
            'ai.backend.resource.min.cpu': '1',
            'ai.backend.resource.min.mem': '256m',
          },
        },
      ]);
      const name = `${registryName}/${namespace}/limits:1`;
      await openImages(page, registryName);

      await imageRow(page, name)
        .getByRole('button', { name: 'Edit Minimum Image Resource Limit' })
        .click();
      const modal = page.getByRole('dialog', {
        name: 'Edit Minimum Image Resource Limit',
      });
      await modal.getByRole('spinbutton', { name: 'CPU' }).fill('2');
      // The label's `256m` shows as 0.25 GiB.
      await sizeInput(modal, 'Memory').fill('2');
      await modal.getByRole('button', { name: 'Save' }).click();
      await expect(modal).toBeHidden();

      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'Resource limit successfully modified' }),
      ).toBeVisible();
      await expect(
        imageRow(page, name).getByRole('cell', {
          name: '2~∞ Core 2~∞ GiB',
        }),
      ).toBeVisible();
      const [image] = await findImages(registryName);
      const minimum = Object.fromEntries(
        image.resourceLimits.map(({ slotName, min }) => [
          slotName,
          Number(min),
        ]),
      );
      expect(minimum).toEqual({ cpu: 2, mem: 2 * 1024 ** 3 });
    },
  );

  test(
    'Admin can edit the apps of an image',
    { tag: ['@scenario', '@sc:image.edit-apps'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const namespace = uniqueName('namespace');
      const { registryName } = await createScannedImages(cleanup, [
        {
          repository: `${namespace}/apps`,
          tag: '1',
          labels: { 'ai.backend.service-ports': 'jupyter:http:8081' },
        },
      ]);
      const name = `${registryName}/${namespace}/apps:1`;
      await openImages(page, registryName);
      const openApps = () =>
        imageRow(page, name)
          .getByRole('button', { name: 'Manage Apps' })
          .click();
      const modal = page.getByRole('dialog', { name: 'Manage Apps' });

      await openApps();
      await modal.getByRole('textbox', { name: 'Port 1' }).fill('8090');
      await modal.getByRole('button', { name: 'Add app' }).click();
      await modal.getByRole('textbox', { name: 'App Name 2' }).fill('e2e-app');
      await modal.getByRole('textbox', { name: 'Protocol 2' }).fill('tcp');
      await modal.getByRole('textbox', { name: 'Port 2' }).fill('9000');
      await modal.getByRole('button', { name: 'OK' }).click();
      await expect(modal).toBeHidden();

      await expect(
        page
          .getByRole('status')
          .filter({ hasText: 'Image Ports successfully modified' }),
      ).toBeVisible();
      const [image] = await findImages(registryName);
      expect(image.labelOverrides).toContainEqual({
        key: 'ai.backend.service-ports',
        value: 'jupyter:http:8090,e2e-app:tcp:9000',
      });
      // The dialog opens with the saved list.
      await openApps();
      await expect(
        modal.getByRole('textbox', { name: 'App Name 2' }),
      ).toHaveValue('e2e-app');
      await expect(modal.getByRole('textbox', { name: 'Port 1' })).toHaveValue(
        '8090',
      );
    },
  );

  test(
    'Admin can register a registry image by its address',
    { tag: ['@scenario', '@sc:image.import'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await loginAsAdmin(page, request);
      const namespace = uniqueName('namespace');
      // A registry on this host: nothing goes to an outside service.
      const registry = await startRegistry([
        { repository: `${namespace}/imported`, tag: '1' },
      ]);
      cleanup(registry.close);
      const registryName = `${uniqueName('registry')}.example.test`;
      cleanup(() => removeRegistry(registryName));
      await createNamespace(
        await createRegistry(registryName, registry.url),
        namespace,
      );
      const name = `${registryName}/${namespace}/imported:1`;
      await openImages(page, registryName);
      await expect(imageRow(page, name)).toHaveCount(0);

      await page.getByRole('button', { name: 'Import Image' }).click();
      const modal = page.getByRole('dialog', {
        name: 'Import Image from Registry',
      });
      await modal.getByRole('textbox', { name: 'Image references' }).fill(name);
      await modal.getByRole('button', { name: 'Import Image' }).click();
      await expect(modal).toBeHidden({ timeout: 30_000 });

      await expect(imageRow(page, name)).toBeVisible();
      expect((await findImages(registryName)).map((i) => i.name)).toEqual([
        name,
      ]);
    },
  );

  test.fixme(
    'Admin can install an image',
    {
      tag: ['@scenario', '@sc:image.install'],
      annotation: [
        { type: 'route', description: '/admin/environment' },
        {
          type: 'fixme',
          description: 'Cannot run: v2 has no image installation.',
        },
      ],
    },
    async () => {},
  );
});
