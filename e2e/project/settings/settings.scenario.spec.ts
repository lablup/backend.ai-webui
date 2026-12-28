// Scenario tests of the Settings feature (rules: e2e/README.md).
import {
  createAccount,
  signIn,
  type Cleanup,
  type ScenarioAccount,
} from '../../utils/scenario-account';
import { gql, test } from '../../utils/scenario-api';
import { webServerEndpoint, webuiEndpoint } from '../../utils/test-util';
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { generateKeyPairSync } from 'node:crypto';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/dashboard',
};

/** Signs in as a new account and opens "Preferences" of its user menu. */
async function openSettings(
  page: Page,
  request: APIRequestContext,
  cleanup: Cleanup,
): Promise<ScenarioAccount> {
  const account = await createAccount(cleanup);
  await signIn(page, request, account);
  await page.getByTestId('user-dropdown-button').click();
  await page.getByRole('menuitem', { name: 'Preferences' }).click();
  await expect(settingsDialog(page)).toBeVisible();
  return account;
}

const settingsDialog = (page: Page) => page.getByTestId('user-settings-modal');

const openCategory = (page: Page, name: string) =>
  settingsDialog(page)
    .getByRole('navigation')
    .getByRole('button', { name })
    .click();

const select = async (page: Page, testId: string, option: string | RegExp) => {
  await settingsDialog(page).getByTestId(testId).getByRole('combobox').click();
  await page.getByRole('option', { name: option }).click();
};

const openConfig = (page: Page, testId: string) =>
  settingsDialog(page)
    .getByTestId(testId)
    .getByRole('button', { name: 'Config' })
    .click();

/** A new public key in the OpenSSH form. */
function sshPublicKey() {
  const raw = generateKeyPairSync('ed25519')
    .publicKey.export({ format: 'der', type: 'spki' })
    .subarray(-32);
  const part = (value: Buffer) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(value.length);
    return Buffer.concat([length, value]);
  };
  const blob = Buffer.concat([part(Buffer.from('ssh-ed25519')), part(raw)]);
  return `ssh-ed25519 ${blob.toString('base64')}`;
}

const sshKeys = async (page: Page) =>
  (
    await gql<{
      mySshKeys: { items: { publicKey: string; isDefault: boolean }[] };
    }>(page, `{ mySshKeys { items { publicKey isDefault } } }`)
  ).mySshKeys.items;

const byPublicKey = <T extends { publicKey: string }>(keys: T[]) =>
  [...keys].sort((a, b) => a.publicKey.localeCompare(b.publicKey));

/** Opens the SSH key list and adds `key` through it. */
async function addSshKey(page: Page, key: string) {
  const dialog = page.getByRole('dialog', { name: 'SSH Keypair Management' });
  await dialog.getByRole('textbox', { name: 'Public Key' }).fill(key);
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog.getByTitle(key)).toBeVisible();
}

const sshKeyRow = (page: Page, key: string) =>
  page
    .getByRole('dialog', { name: 'SSH Keypair Management' })
    .getByRole('row')
    .filter({ has: page.getByTitle(key) });

const bootstrapScript = async (page: Page) =>
  (
    await gql<{
      myBootstrapScripts: {
        items: { latestRevision: { script: string } }[];
      };
    }>(
      page,
      `{ myBootstrapScripts(filter: { isDefault: true }) {
           items { latestRevision { script } } } }`,
    )
  ).myBootstrapScripts.items.map((item) => item.latestRevision.script);

/**
 * Opens a script editor once it has read the stored script: text typed before
 * that answer is replaced by it.
 */
async function openScript(page: Page, testId: string) {
  const read = page.waitForResponse((response) =>
    /query ShellScriptEditModal/.test(response.request().postData() ?? ''),
  );
  await openConfig(page, testId);
  await (await read).finished();
}

const typeScript = async (page: Page, dialogName: string, script: string) => {
  const editor = page
    .getByRole('dialog', { name: dialogName })
    .getByRole('textbox', { name: 'Shell Script' });
  await editor.fill(script);
  await expect(editor).toContainText(script);
};

test.describe('Settings scenarios', { tag: ['@settings'] }, () => {
  test(
    'A user can change the language, notifications and theme mode and keep them',
    {
      tag: ['@scenario', '@sc:settings.edit-preferences', '@mock'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      // Mock: headless Chromium reports the notification permission as denied,
      // whatever the browser context grants, and the app then turns it off.
      await page.addInitScript(() => {
        Object.defineProperty(Notification, 'permission', {
          get: () => 'granted',
        });
      });
      await page.emulateMedia({ colorScheme: 'light' });
      await openSettings(page, request, cleanup);

      await select(page, 'items-theme-mode', 'Dark Mode');
      await expect(page.locator('body')).toHaveClass(/dark-theme/);
      const notification = settingsDialog(page)
        .getByTestId('items-desktop-notification')
        .getByRole('checkbox');
      // The box follows the stored setting, so it turns on after the write.
      await notification.click();
      await expect(notification).toBeChecked();
      await settingsDialog(page)
        .getByTestId('items-language-select')
        .getByRole('button', { name: /^Language/ })
        .click();
      await page.getByRole('option', { name: /^한국어/ }).click();
      await expect(
        page.getByRole('dialog', { name: '설정 및 로그' }),
      ).toBeVisible();

      // All three are kept in the browser, so a reload is what shows it.
      await page.reload();
      const dialog = page.getByTestId('user-settings-modal');
      // A reload boots the whole app again.
      await expect(dialog).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('body')).toHaveClass(/dark-theme/);
      await expect(
        dialog.getByTestId('items-theme-mode').getByRole('combobox'),
      ).toContainText('다크 모드');
      await expect(dialog.getByTestId('items-language-select')).toContainText(
        '한국어',
      );
      await expect(
        dialog.getByTestId('items-desktop-notification').getByRole('checkbox'),
      ).toBeChecked();
    },
  );

  test(
    'A user can create an SSH key and make it the default',
    { tag: ['@scenario', '@sc:settings.create-ssh-key'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await openSettings(page, request, cleanup);
      await openConfig(page, 'items-ssh-keypair-management');
      const [first, second] = [sshPublicKey(), sshPublicKey()];
      await addSshKey(page, first);
      await addSshKey(page, second);

      await sshKeyRow(page, second)
        .getByRole('button', { name: 'Set as default' })
        .click();
      await expect(
        sshKeyRow(page, second).getByRole('button', { name: 'Set as default' }),
      ).toBeDisabled();
      await expect(
        sshKeyRow(page, first).getByRole('button', { name: 'Set as default' }),
      ).toBeEnabled();

      await expect
        .poll(async () => byPublicKey(await sshKeys(page)))
        .toEqual(
          byPublicKey([
            { publicKey: first, isDefault: false },
            { publicKey: second, isDefault: true },
          ]),
        );
    },
  );

  test(
    'A user can delete an SSH key',
    { tag: ['@scenario', '@sc:settings.delete-ssh-key'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await openSettings(page, request, cleanup);
      const [kept, removed] = [sshPublicKey(), sshPublicKey()];
      for (const publicKey of [kept, removed]) {
        await gql(
          page,
          `mutation ($input: CreateMySSHKeyInput!) {
             createMySshKey(input: $input) { id }
           }`,
          { input: { publicKey } },
        );
      }
      await openConfig(page, 'items-ssh-keypair-management');
      await sshKeyRow(page, removed)
        .getByRole('button', { name: 'Delete' })
        .click();
      await page.getByRole('button', { name: 'Confirm' }).click();

      await expect(sshKeyRow(page, removed)).toHaveCount(0);
      await expect(sshKeyRow(page, kept)).toBeVisible();
      await expect
        .poll(async () => (await sshKeys(page)).map((key) => key.publicKey))
        .toEqual([kept]);
    },
  );

  test(
    'A user can save and clear the bootstrap script',
    {
      tag: ['@scenario', '@sc:settings.edit-bootstrap-script'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await openSettings(page, request, cleanup);
      const script = 'echo e2e-bootstrap';
      const name = 'Edit Bootstrap Script';
      const dialog = page.getByRole('dialog', { name });

      // A stored script to replace: the editor shows it once it has read it,
      // and only then keeps what is typed.
      const stored = 'echo e2e-stored';
      const { myUser } = await gql<{ myUser: { entityId: string } }>(
        page,
        `{ myUser { entityId } }`,
      );
      const { createBootstrapScript } = await gql<{
        createBootstrapScript: { fieldId: string };
      }>(
        page,
        `mutation ($input: CreateBootstrapScriptInput!) {
           createBootstrapScript(input: $input) { fieldId }
         }`,
        { input: { userId: myUser.entityId, script: stored } },
      );
      await gql(
        page,
        `mutation ($id: UUID!) {
           switchDefaultBootstrapScript(id: $id) { fieldId }
         }`,
        { id: createBootstrapScript.fieldId },
      );

      await openScript(page, 'items-edit-bootstrap-script');
      await expect(
        dialog.getByRole('textbox', { name: 'Shell Script' }),
      ).toContainText(stored);
      await typeScript(page, name, script);
      await dialog.getByRole('button', { name: 'Save And Close' }).click();
      await expect(dialog).toBeHidden();
      await expect.poll(() => bootstrapScript(page)).toEqual([script]);

      await openScript(page, 'items-edit-bootstrap-script');
      await expect(
        dialog.getByRole('textbox', { name: 'Shell Script' }),
      ).toContainText(script);
      await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
      const confirm = page
        .getByRole('dialog')
        .filter({ hasText: 'This action cannot be undone' });
      await confirm.getByRole('textbox').fill('Delete');
      await confirm
        .getByRole('button', { name: 'Delete', exact: true })
        .click();
      await expect(dialog).toBeHidden();
      await expect.poll(() => bootstrapScript(page)).toEqual([]);
    },
  );

  test(
    'A user can save a shell configuration file',
    {
      tag: ['@scenario', '@sc:settings.edit-config-script'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      await openSettings(page, request, cleanup);
      const script = 'export E2E_CONFIG=1';
      const name = 'Edit User Config Script';
      const dialog = page.getByRole('dialog', { name });

      // A stored file to replace: the editor shows it once it has read it, and
      // only then keeps what is typed.
      const stored = 'export E2E_STORED=1';
      const { myUser } = await gql<{ myUser: { entityId: string } }>(
        page,
        `{ myUser { entityId } }`,
      );
      const { createAutoGeneratedFile } = await gql<{
        createAutoGeneratedFile: { entityId: string };
      }>(
        page,
        `mutation ($input: CreateAutoGeneratedFileInput!) {
           createAutoGeneratedFile(input: $input) { entityId }
         }`,
        {
          input: {
            scope: { type: 'USER', id: myUser.entityId },
            path: '.bashrc',
            permission: '0644',
            data: stored,
          },
        },
      );
      await gql(
        page,
        `mutation ($id: UUID!) {
           switchDefaultAutoGeneratedFile(id: $id) { entityId }
         }`,
        { id: createAutoGeneratedFile.entityId },
      );

      await openScript(page, 'items-edit-user-config-script');
      await expect(
        dialog.getByRole('textbox', { name: 'Shell Script' }),
      ).toContainText(stored);
      await typeScript(page, name, script);
      await dialog.getByRole('button', { name: 'Save And Close' }).click();
      await expect(dialog).toBeHidden();

      await expect
        .poll(
          async () =>
            (
              await gql<{
                myAutoGeneratedFiles: {
                  items: { path: string; latestRevision: { data: string } }[];
                };
              }>(
                page,
                `{ myAutoGeneratedFiles(filter: { isDefault: true }) {
                   items { path latestRevision { data } } } }`,
              )
            ).myAutoGeneratedFiles.items.find((file) => file.path === '.bashrc')
              ?.latestRevision.data,
        )
        .toBe(script);

      await openScript(page, 'items-edit-user-config-script');
      await expect(
        dialog.getByRole('textbox', { name: 'Shell Script' }),
      ).toContainText(script);
    },
  );

  test(
    'A user can view the request log',
    { tag: ['@scenario', '@sc:settings.view-request-log'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      await openSettings(page, request, cleanup);
      await openCategory(page, 'Logs');
      const dialog = settingsDialog(page);
      // The request the user menu made, found by the query it sent.
      await dialog
        .getByRole('textbox', { name: 'Search logs' })
        .fill('UserDropdownMenuQuery');
      // The query may have been sent more than once.
      await expect(
        dialog
          .getByRole('row')
          .filter({ hasText: `${webServerEndpoint}/api/admin/gql` })
          .filter({ hasText: 'UserDropdownMenuQuery' })
          .filter({ has: page.getByRole('cell', { name: 'POST' }) })
          .filter({ has: page.getByRole('cell', { name: '200 OK' }) }),
      ).not.toHaveCount(0);
    },
  );

  test(
    'A user can view their login sessions and login history',
    {
      tag: ['@scenario', '@sc:settings.view-login-history'],
      annotation: ROUTE,
    },
    async ({ page, request, cleanup }) => {
      const account = await openSettings(page, request, cleanup);
      const counts = await gql<{
        myLoginSessions: { totalCount: number };
        myLoginHistories: { totalCount: number };
      }>(
        page,
        `{ myLoginSessions { totalCount } myLoginHistories { totalCount } }`,
      );
      expect(counts.myLoginSessions.totalCount).toBeGreaterThan(0);
      expect(counts.myLoginHistories.totalCount).toBeGreaterThan(0);
      const dialog = settingsDialog(page);
      // The table's header row holds no email, so these are the data rows.
      const sessions = dialog
        .getByRole('row')
        .filter({ hasText: account.email });

      await openCategory(page, 'Login Sessions');
      await expect(sessions).toHaveCount(counts.myLoginSessions.totalCount);

      await openCategory(page, 'Login History');
      await expect(
        dialog.getByRole('row').filter({ hasText: 'SUCCESS' }),
      ).toHaveCount(counts.myLoginHistories.totalCount);
    },
  );

  // The login ends, but the list keeps the row: it asks for every status and
  // shows none, so the ended session still offers "Revoke Session".
  test.fixme(
    'A user can force another of their login sessions to end',
    {
      tag: ['@scenario', '@sc:settings.revoke-login-session'],
      annotation: [
        ROUTE,
        {
          type: 'fixme',
          description:
            'Product defect: a revoked session stays in the Login Sessions list, unmarked.',
        },
      ],
    },
    async ({ page, request, cleanup }) => {
      const account = await createAccount(cleanup);
      // The other login: its cookie asks the server on its own.
      const login = await fetch(`${webServerEndpoint}/api/v2/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: 'password',
          username: account.email,
          password: account.password,
        }),
      });
      const cookie = login.headers
        .getSetCookie()
        .find((value) => value.startsWith('bai_session='))!
        .split(';')[0];
      const ask = (query: string) =>
        fetch(`${webServerEndpoint}/api/admin/gql`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: JSON.stringify({ query }),
        });
      expect((await ask(`{ myUser { entityId } }`)).status).toBe(200);

      await signIn(page, request, account);
      await page.getByTestId('user-dropdown-button').click();
      await page.getByRole('menuitem', { name: 'Preferences' }).click();
      await openCategory(page, 'Login Sessions');
      const rows = settingsDialog(page)
        .getByRole('row')
        .filter({ hasText: account.email });
      await expect(rows).toHaveCount(2);

      // The list is ordered by creation time, newest first, and its rows show
      // no other difference: the other login, made first, is the last row.
      const row = rows.last();
      await row.hover();
      await row.getByRole('button', { name: 'Revoke Session' }).click();
      await page.getByRole('button', { name: 'Revoke', exact: true }).click();

      await expect(
        page.getByRole('status').filter({ hasText: 'Login session revoked.' }),
      ).toBeAttached();
      await expect
        .poll(async () => (await ask(`{ myUser { entityId } }`)).status)
        .toBe(401);
      await expect(rows).toHaveCount(1);
      // The page's own session is the one that stays.
      await gql(page, `{ myUser { entityId } }`);
    },
  );

  test(
    'A user can turn on the WebUI assistant and open it',
    { tag: ['@scenario', '@sc:settings.enable-assistant'], annotation: ROUTE },
    async ({ page, request, cleanup }) => {
      // Nothing may leave the test server: a request to another host is
      // stopped, and one that the product made fails the test. The dev
      // server's inspector (react-grab, dev builds only) asks two hosts.
      const devTool = ['www.react-grab.com', 'fonts.googleapis.com'];
      const outbound: string[] = [];
      await page.route(
        (url) =>
          ![webuiEndpoint, webServerEndpoint].some(
            (endpoint) => new URL(endpoint).hostname === url.hostname,
          ),
        (route) => {
          const { hostname, href } = new URL(route.request().url());
          if (!devTool.includes(hostname)) outbound.push(href);
          return route.abort();
        },
      );
      await openSettings(page, request, cleanup);
      await settingsDialog(page)
        .getByTestId('items-experimental-webui-assistant')
        .getByRole('checkbox')
        .check();
      await settingsDialog(page)
        .getByRole('button', { name: 'Close', exact: true })
        .click();
      await expect(settingsDialog(page)).toBeHidden();

      const button = page
        .getByTestId('webui-header')
        .getByRole('button', { name: 'Open WebUI Assistant' });
      await button.click();
      await expect(
        page.getByRole('dialog', { name: /WebUI Assistant/ }),
      ).toBeVisible();
      expect(outbound).toEqual([]);
    },
  );
});
