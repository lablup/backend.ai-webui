// Scenario tests of the Domain user feature (rules: e2e/README.md).
import { createDomain, createUser, openList } from '../../utils/scenario-admin';
import { apiGql, test } from '../../utils/scenario-api';
import { loginAsDomainAdmin } from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

const usersWithEmail = (
  page: Page,
  email: string,
  status: 'ACTIVE' | 'INACTIVE' = 'ACTIVE',
) =>
  openList(page, 'admin/users', {
    status,
    filter: { email: { equals: email } },
  });

test.describe('Domain user scenarios', { tag: ['@domain-user'] }, () => {
  test(
    'A domain admin sees only users of their domain and no actions such as permanent delete',
    {
      tag: ['@scenario', '@sc:domain-user.manage-scope'],
      annotation: { type: 'route', description: '/admin/users' },
    },
    async ({ page, request, cleanup }) => {
      const mine = await createUser(cleanup, 'mine');
      const domain = await createDomain(cleanup, 'domain');
      const other = await createUser(cleanup, 'other', {
        domainName: domain.name,
      });
      const deleted = await createUser(cleanup, 'gone');
      await apiGql(`mutation ($id: UUID!) { deleteUser(id: $id) { state } }`, {
        id: deleted.entityId,
      });

      await loginAsDomainAdmin(page, request);
      await usersWithEmail(page, mine.email);
      const row = rowOf(page, mine.email);
      await expect(row).toBeVisible();
      // The domain admin edits and deactivates, and does nothing beyond that.
      await row.hover();
      const cell = row.getByRole('cell').filter({ hasText: mine.email });
      for (const action of ['User Detail', 'Edit', 'Deactivate']) {
        await expect(
          cell.getByRole('button', { name: action, exact: true }),
        ).toBeVisible();
      }
      await expect(
        cell.getByRole('button', { name: 'More actions' }),
      ).toHaveCount(0);
      await row.getByRole('checkbox').click();
      await expect(page.getByText('1 selected')).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Action', exact: true }),
      ).toHaveCount(0);
      await expect(
        page.getByRole('button', { name: 'Login Sessions' }),
      ).toHaveCount(0);
      // One user at a time: no menu for bulk or CSV creation.
      await expect(
        page.getByRole('group', { name: 'Create User' }),
      ).toHaveCount(0);

      await usersWithEmail(page, deleted.email, 'INACTIVE');
      const deletedRow = rowOf(page, deleted.email);
      await expect(deletedRow).toBeVisible();
      await deletedRow.hover();
      await expect(
        deletedRow.getByRole('button', { name: 'User Detail' }),
      ).toBeVisible();
      for (const action of [
        'Restore user',
        'Permanently Delete',
        'More actions',
      ]) {
        await expect(
          deletedRow
            .getByRole('cell')
            .filter({ hasText: deleted.email })
            .getByRole('button', { name: action }),
        ).toHaveCount(0);
      }

      // The user of the other domain is not listed; their own domain's is.
      const answered = page.waitForResponse((response) =>
        Boolean(
          response
            .request()
            .postData()
            ?.includes('query AdminUserManagementQuery('),
        ),
      );
      await usersWithEmail(page, other.email);
      const { data } = await (await answered).json();
      expect(data.scopedUsers.totalCount).toBe(0);
      await expect(rowOf(page, other.email)).toHaveCount(0);
    },
  );
});
