/**
 * Data the agent, resource group and scheduler scenarios prepare and remove,
 * and the skip of the tests that change server-global settings.
 */
import { resolveE2EParts } from '../e2e-parts';
import { uniqueName } from './scenario-admin';
import { apiGql } from './scenario-api';
import { type Page, test } from '@playwright/test';

type Cleanup = (remove: () => Promise<unknown>) => void;

export const adminPartOnly = () =>
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'changes server-global settings; runs only with E2E_PART=admin',
  );

/**
 * The toast on the screen: the live region outside the app root repeats its
 * text for a moment, so a page-wide text locator finds both.
 */
export const toast = (page: Page, text: string) =>
  page.locator('#react-root').getByText(text);

export async function findResourceGroup(name: string) {
  const { adminResourceGroups } = await apiGql<{
    adminResourceGroups: {
      items: {
        entityId: string;
        description: string | null;
        isActive: boolean;
        isPublic: boolean;
        sessionProfile: { clusterMode: string } | null;
      }[];
    };
  }>(
    `query ($filter: AdminResourceGroupFilter) {
       adminResourceGroups(filter: $filter, limit: 1) {
         items {
           entityId description isActive isPublic
           sessionProfile { clusterMode }
         }
       }
     }`,
    { filter: { name: { equals: name } } },
  );
  return adminResourceGroups.items[0];
}

/** Unlinks the group from the domains it is linked to, then purges it. */
export async function removeResourceGroup(name: string) {
  const group = await findResourceGroup(name);
  if (!group) return;
  const { adminDomains } = await apiGql<{
    adminDomains: { items: { entityId: string }[] };
  }>(`{ adminDomains(limit: 100) { items { entityId } } }`);
  for (const domain of adminDomains.items) {
    await apiGql(
      `mutation ($input: DomainResourceGroupPairInput!) {
         unlinkDomainResourceGroup(input: $input) { domainId }
       }`,
      { input: { domainId: domain.entityId, resourceGroupId: group.entityId } },
    ).catch(() => {});
  }
  await apiGql(
    `mutation ($id: UUID!) { purgeResourceGroup(id: $id) { entityId } }`,
    { id: group.entityId },
  );
}

/** A resource group of the test's own, linked to no domain. */
export async function createResourceGroup(
  cleanup: Cleanup,
  label: string,
  input: Record<string, unknown> = {},
) {
  const name = uniqueName(label);
  cleanup(() => removeResourceGroup(name));
  const { adminCreateResourceGroup } = await apiGql<{
    adminCreateResourceGroup: { entityId: string };
  }>(
    `mutation ($input: CreateResourceGroupInput!) {
       adminCreateResourceGroup(input: $input) { entityId }
     }`,
    { input: { name, ...input } },
  );
  return { entityId: adminCreateResourceGroup.entityId, name };
}
