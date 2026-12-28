// Scenario tests of the Domain session feature (rules: e2e/README.md).
import { apiGql, test } from '../../utils/scenario-api';
import {
  createProject,
  createSession,
  createUser,
  joinProject,
  listUrl,
  resourceGroupId,
  uniqueName,
} from '../../utils/scenario-project';
import { loginAsDomainAdmin, navigateTo } from '../../utils/test-util';
import { expect } from '@playwright/test';

test.describe('Domain session scenarios', { tag: ['@domain-session'] }, () => {
  test(
    'A domain admin sees only the sessions of their domain',
    {
      tag: ['@scenario', '@sc:domain-session.list'],
      annotation: [{ type: 'route', description: '/admin/session' }],
    },
    async ({ page, request, cleanup }) => {
      // Sessions of this test share this part of their name.
      const mark = uniqueName('ds');

      // Another domain, able to run a session.
      const domainName = uniqueName('dom');
      const { adminCreateDomain } = await apiGql<{
        adminCreateDomain: { entityId: string };
      }>(
        `mutation ($input: CreateDomainInput!) {
           adminCreateDomain(input: $input) { entityId }
         }`,
        { input: { name: domainName } },
      );
      const otherDomainId = adminCreateDomain.entityId;
      cleanup(async () => {
        await apiGql(
          `mutation ($id: UUID!) { deleteDomain(id: $id) { entityId } }`,
          { id: otherDomainId },
        );
        await apiGql(
          `mutation ($id: UUID!) { purgeDomain(id: $id) { entityId } }`,
          { id: otherDomainId },
        );
      });
      await apiGql(
        `mutation ($input: DomainResourceGroupPairInput!) {
           linkDomainResourceGroup(input: $input) { __typename }
         }`,
        {
          input: {
            domainId: otherDomainId,
            resourceGroupId: await resourceGroupId(),
          },
        },
      );

      const inMine = await createUser(cleanup, 'ds-mine');
      const myProject = await createProject(cleanup, 'ds-mine');
      await joinProject(myProject.entityId, [inMine.entityId]);
      const inOther = await createUser(cleanup, 'ds-other', { domainName });
      const otherProject = await createProject(cleanup, 'ds-other', domainName);
      await joinProject(otherProject.entityId, [inOther.entityId]);

      await createSession(cleanup, myProject.entityId, 'ds', {
        userId: inMine.entityId,
        name: `${mark}-mine`,
      });
      await createSession(cleanup, otherProject.entityId, 'ds', {
        userId: inOther.entityId,
        name: `${mark}-other`,
      });

      await loginAsDomainAdmin(page, request);
      await navigateTo(
        page,
        listUrl('admin/session', { filter: { name: { contains: mark } } }),
      );

      await expect(
        page.getByRole('row').filter({ hasText: `${mark}-mine` }),
      ).toBeVisible();
      await expect(
        page.getByRole('row').filter({ hasText: `${mark}-other` }),
      ).toHaveCount(0);
    },
  );
});
