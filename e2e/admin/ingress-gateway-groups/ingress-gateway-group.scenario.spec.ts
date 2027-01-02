// Scenario tests of the Ingress Gateway Groups feature (rules: e2e/README.md).
import {
  createProject,
  domainId,
  uniqueName,
} from '../../utils/scenario-admin';
import { test } from '../../utils/scenario-api';
import { adminPartOnly, toast } from '../../utils/scenario-infra';
import {
  allowIngressGroup,
  createIngressGateway,
  createIngressGroup,
  findIngressGroup,
  gatewayCluster,
  removeIngressGroup,
  wildcardDomainOf,
} from '../../utils/scenario-ingress';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { suppressAdminViewSwitchTour } from '../../utils/webui-settings-util';
import { expect, type Page } from '@playwright/test';

const LIST = { type: 'route', description: '/admin/ingress-gateway-groups' };
const DETAIL = {
  type: 'route',
  description: '/admin/ingress-gateway-groups/:ingressGatewayGroupId',
};
const LIST_PATH = 'admin/ingress-gateway-groups';

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const dialogOf = (page: Page, title: string) =>
  page
    .getByRole('dialog')
    .or(page.getByRole('alertdialog'))
    .filter({ hasText: title });

/** A value of the detail page, alone in its element. */
const shown = (page: Page, text: string) =>
  page.locator('#react-root').getByText(text, { exact: true });

async function openDetail(page: Page, id: string, query = '') {
  await navigateTo(page, `${LIST_PATH}/${id}${query}`);
}

/** The list narrowed to one name, so no other group's rows show. */
async function searchList(page: Page, name: string) {
  await page.getByRole('textbox', { name: 'Search by name' }).fill(name);
}

test.describe(
  'Ingress gateway group scenarios',
  { tag: ['@ingress-gateway-group'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await suppressAdminViewSwitchTour(page);
      await loginAsAdmin(page, request);
    });

    test(
      'Superadmin can view ingress gateway groups',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.view'],
        annotation: [LIST, DETAIL],
      },
      async ({ page, cleanup }) => {
        const group = await createIngressGroup(cleanup, 'igg-view');
        const { cluster, gatewayName } = await createIngressGateway(
          group.entityId,
        );

        await navigateTo(page, LIST_PATH);
        await searchList(page, group.name);
        const row = rowOf(page, group.name);
        await expect(row).toContainText('Public');
        await expect(row).toContainText('External network');
        await expect(row).toContainText(`*.${group.wildcardDomain}`);
        // The ingress gateway and the address counts.
        await expect(
          row.getByRole('cell', { name: '1', exact: true }),
        ).toBeVisible();
        await expect(
          row.getByRole('cell', { name: '0', exact: true }),
        ).toBeVisible();

        await row.getByRole('link', { name: group.name }).click();
        await expect(
          page.getByRole('heading', { name: group.name }),
        ).toBeVisible();
        await expect(shown(page, `*.${group.wildcardDomain}`)).toBeVisible();
        const gateway = rowOf(page, gatewayName);
        await expect(gateway).toContainText(cluster.name);
        await expect(gateway).toContainText(cluster.namespace);
      },
    );

    test(
      'Superadmin can create an ingress gateway group',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.create'],
        annotation: [LIST],
      },
      async ({ page, cleanup }) => {
        const name = uniqueName('igg-create');
        const domain = wildcardDomainOf(name);
        cleanup(() => removeIngressGroup(name));
        await navigateTo(page, LIST_PATH);

        await page
          .getByRole('button', { name: 'Create Ingress Gateway Group' })
          .click();
        const modal = dialogOf(page, 'Create Ingress Gateway Group');
        await modal
          .getByRole('textbox', { name: 'Name', exact: true })
          .fill(name);
        await modal.getByRole('radio', { name: 'Public', exact: true }).click();
        await modal.getByRole('radio', { name: 'Internal network' }).click();
        await modal
          .getByRole('textbox', { name: 'Domain', exact: true })
          .fill(`*.${domain}`);
        await modal
          .getByRole('textbox', { name: 'HTTPS ports' })
          .fill('443, 8443');
        await modal.getByRole('textbox', { name: 'TCP ports' }).fill('10000');
        await modal
          .getByRole('textbox', { name: 'Allowed client IPs' })
          .fill('10.0.0.0/8');
        await modal
          .getByRole('button', { name: 'Create', exact: true })
          .click();
        await expect(
          toast(page, 'Ingress gateway group created.'),
        ).toBeVisible();

        await searchList(page, name);
        const row = rowOf(page, name);
        await expect(row).toContainText('Public');
        await expect(row).toContainText('Internal network');
        await expect(row).toContainText(`*.${domain}`);
        await expect(row).toContainText('Registration required');
        expect(await findIngressGroup(name)).toMatchObject({
          purpose: 'PUBLIC',
          network: 'INTERNAL',
          wildcardDomain: domain,
          httpsPorts: [443, 8443],
          tcpPorts: [10000],
          allowedClientIps: ['10.0.0.0/8'],
          isDefault: false,
        });
      },
    );

    test(
      'Superadmin can edit an ingress gateway group',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.edit'],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        const group = await createIngressGroup(cleanup, 'igg-edit');
        const name = uniqueName('igg-edited');
        const domain = wildcardDomainOf(name);
        cleanup(() => removeIngressGroup(name));
        await openDetail(page, group.entityId);

        await page.getByRole('button', { name: 'Edit', exact: true }).click();
        const modal = dialogOf(page, 'Edit Ingress Gateway Group');
        await modal
          .getByRole('textbox', { name: 'Name', exact: true })
          .fill(name);
        await modal.getByRole('radio', { name: 'Internal network' }).click();
        await modal
          .getByRole('textbox', { name: 'Domain', exact: true })
          .fill(`*.${domain}`);
        await modal.getByRole('textbox', { name: 'HTTPS ports' }).fill('8443');
        await modal.getByRole('textbox', { name: 'TCP ports' }).fill('10000');
        await modal
          .getByRole('textbox', { name: 'Allowed client IPs' })
          .fill('192.168.10.0/24');
        await modal.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(modal).toBeHidden();

        await expect(page.getByRole('heading', { name })).toBeVisible();
        await expect(shown(page, `*.${domain}`)).toBeVisible();
        await expect(shown(page, 'Internal network')).toBeVisible();
        await expect(shown(page, '8443')).toBeVisible();
        await expect(shown(page, '10000')).toBeVisible();
        await expect(shown(page, '192.168.10.0/24')).toBeVisible();
        expect(await findIngressGroup(name)).toMatchObject({
          entityId: group.entityId,
          network: 'INTERNAL',
          wildcardDomain: domain,
          httpsPorts: [8443],
          tcpPorts: [10000],
          allowedClientIps: ['192.168.10.0/24'],
        });
      },
    );

    test(
      'Superadmin can delete an ingress gateway group',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.delete'],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        const group = await createIngressGroup(cleanup, 'igg-delete');
        await openDetail(page, group.entityId);

        await page.getByRole('button', { name: 'Delete', exact: true }).click();
        const modal = dialogOf(page, 'Delete Ingress Gateway Group');
        await modal.getByRole('textbox').fill(group.name);
        await modal
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        await expect(
          toast(page, 'Ingress gateway group deleted.'),
        ).toBeVisible();

        await expect(page).toHaveURL(/\/admin\/ingress-gateway-groups(\?|$)/);
        await searchList(page, group.name);
        await expect(rowOf(page, group.name)).toBeHidden();
        expect(await findIngressGroup(group.name)).toBeUndefined();
      },
    );

    test(
      'Superadmin can register an ingress gateway',
      {
        tag: [
          '@scenario',
          '@sc:ingress-gateway-group.register-ingress-gateway',
        ],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        const group = await createIngressGroup(cleanup, 'igg-register');
        const cluster = await gatewayCluster();
        const gatewayName = uniqueName('gw');
        await openDetail(page, group.entityId);

        await page
          .getByRole('button', { name: 'Register ingress gateway' })
          .click();
        const modal = dialogOf(page, 'Register ingress gateway');
        await modal.getByRole('combobox', { name: /Cluster/ }).click();
        await page
          .getByRole('combobox', { name: 'Search options' })
          .fill(cluster.name);
        await page
          .getByRole('option', { name: cluster.name, exact: true })
          .click();
        await modal
          .getByRole('textbox', { name: 'Gateway (k8s) name' })
          .fill(gatewayName);
        await expect(
          modal.getByRole('textbox', { name: 'namespace (k8s)' }),
        ).toHaveValue(cluster.namespace);
        await modal
          .getByRole('button', { name: 'Register', exact: true })
          .click();
        await expect(toast(page, 'Ingress gateway registered.')).toBeVisible();

        const row = rowOf(page, gatewayName);
        await expect(row).toContainText(cluster.name);
        await expect(row).toContainText(cluster.namespace);
        expect(
          (await findIngressGroup(group.name)).ingressGateways.items,
        ).toMatchObject([
          {
            executionEnvironmentId: cluster.entityId,
            gateway: { namespace: cluster.namespace, name: gatewayName },
          },
        ]);
      },
    );

    test(
      'Superadmin can edit an ingress gateway',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.edit-ingress-gateway'],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        const group = await createIngressGroup(cleanup, 'igg-gw-edit');
        const { cluster, gatewayName } = await createIngressGateway(
          group.entityId,
        );
        const newName = uniqueName('gw-edited');
        await openDetail(page, group.entityId);

        await rowOf(page, gatewayName)
          .getByRole('button', { name: 'Edit', exact: true })
          .click();
        const modal = dialogOf(page, 'Edit ingress gateway');
        await modal
          .getByRole('textbox', { name: 'Gateway (k8s) name' })
          .fill(newName);
        await modal.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(toast(page, 'Ingress gateway updated.')).toBeVisible();

        await expect(rowOf(page, newName)).toContainText(cluster.name);
        await expect(rowOf(page, gatewayName)).toBeHidden();
        expect(
          (await findIngressGroup(group.name)).ingressGateways.items,
        ).toMatchObject([
          { gateway: { namespace: cluster.namespace, name: newName } },
        ]);
      },
    );

    test(
      'Superadmin can delete an ingress gateway',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.delete-ingress-gateway'],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        const group = await createIngressGroup(cleanup, 'igg-gw-delete');
        const { gatewayName } = await createIngressGateway(group.entityId);
        await openDetail(page, group.entityId);

        await rowOf(page, gatewayName)
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        const modal = dialogOf(page, 'Delete ingress gateway');
        await modal.getByRole('textbox').fill(gatewayName);
        await modal
          .getByRole('button', { name: 'Delete', exact: true })
          .click();
        await expect(toast(page, 'Ingress gateway deleted.')).toBeVisible();

        await expect(rowOf(page, gatewayName)).toBeHidden();
        expect(
          (await findIngressGroup(group.name)).ingressGateways.items,
        ).toEqual([]);
      },
    );

    test(
      'Superadmin can allow a domain or a project to use an ingress gateway group',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.allow'],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        // Links the group to a domain of the server.
        adminPartOnly();
        const project = await createProject(cleanup, 'igg-allow');
        const group = await createIngressGroup(cleanup, 'igg-allow');
        await openDetail(page, group.entityId, '?tab=allow');

        await page.getByRole('button', { name: 'Add domain' }).click();
        const domainModal = dialogOf(page, 'Add domain');
        await domainModal.getByRole('button', { name: /Domain/ }).click();
        await page
          .getByRole('option', { name: 'default', exact: true })
          .click();
        await page.keyboard.press('Escape');
        await domainModal
          .getByRole('button', { name: 'Add', exact: true })
          .click();
        await expect(domainModal).toBeHidden();
        await expect(
          page.getByRole('cell', { name: 'default', exact: true }),
        ).toBeVisible();

        await page.getByRole('radio', { name: 'Project' }).click();
        await page.getByRole('button', { name: 'Add project' }).click();
        const projectModal = dialogOf(page, 'Add project');
        await projectModal.getByRole('combobox').click();
        await page.keyboard.type(project.name);
        await page.getByRole('option', { name: project.name }).click();
        await page.keyboard.press('Escape');
        await projectModal
          .getByRole('button', { name: 'Add', exact: true })
          .click();
        await expect(projectModal).toBeHidden();

        const row = rowOf(page, project.name);
        await expect(row).toContainText('default');
        await expect(row).toContainText('Available');
        const saved = await findIngressGroup(group.name);
        expect(saved.domains.items).toEqual([{ domainId: await domainId() }]);
        expect(saved.projects.items).toEqual([{ projectId: project.entityId }]);
      },
    );

    test(
      'Superadmin can stop a domain or a project from using an ingress gateway group',
      {
        tag: ['@scenario', '@sc:ingress-gateway-group.disallow'],
        annotation: [DETAIL],
      },
      async ({ page, cleanup }) => {
        // Links the group to a domain of the server.
        adminPartOnly();
        const project = await createProject(cleanup, 'igg-disallow');
        const group = await createIngressGroup(cleanup, 'igg-disallow');
        await allowIngressGroup('Domain', await domainId(), group.entityId);
        await allowIngressGroup('Project', project.entityId, group.entityId);
        await openDetail(page, group.entityId, '?tab=allow&target=project');

        // The confirm button follows the row's button of the same name.
        const remove = async (name: string) => {
          await rowOf(page, name)
            .getByRole('button', { name: 'Remove', exact: true })
            .click();
          await expect(
            page.getByText(`Remove access of ${name}?`),
          ).toBeVisible();
          await page
            .getByRole('button', { name: 'Remove', exact: true })
            .last()
            .click();
          await expect(
            page.getByRole('cell', { name, exact: true }),
          ).toBeHidden();
        };

        await remove(project.name);
        expect((await findIngressGroup(group.name)).projects.items).toEqual([]);

        await page.getByRole('radio', { name: 'Domain' }).click();
        await remove('default');
        expect((await findIngressGroup(group.name)).domains.items).toEqual([]);
      },
    );
  },
);
