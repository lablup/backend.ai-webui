// Scenario tests of the App Addresses feature (rules: e2e/README.md). Each test
// makes its own account and session or deployment and picks only its addresses.
import { getAddress, requireAddress } from '../../utils/app-address-env';
import { createAccount, signIn } from '../../utils/scenario-account';
import { apiGql, test } from '../../utils/scenario-api';
import {
  addressStatus,
  type AppAddress,
  appBody,
  createAppDeployment,
  createAppSession,
  createToken,
  createUnappliedGroup,
  ingressGatewayGroup,
  listFrontends,
  listShares,
  listTokens,
  withdrawShares,
} from '../../utils/scenario-app-address';
import { navigateTo } from '../../utils/test-util';
import { expect as baseExpect, type Page } from '@playwright/test';

// The pages read the server after they open, which takes more than the
// default 5 seconds when the stack is busy.
const expect = baseExpect.configure({ timeout: 30_000 });

const LIST_PATH = 'project/default/app-addresses';

const DETAIL = {
  type: 'route',
  description: '/project/:projectName/app-addresses/:addressId',
};
const LIST = {
  type: 'route',
  description: '/project/:projectName/app-addresses',
};

// A trace records the answer that holds an issued token.
test.use({ trace: 'off' });

const linkRow = (page: Page, url: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('link', { name: url, exact: true }) });

const rowOf = (page: Page, text: string) =>
  page.getByRole('row').filter({ hasText: text });

/** The value of a field of a metadata list. */
const field = (page: Page, label: string) =>
  page
    .locator('dt')
    .filter({ hasText: new RegExp(`^${label}$`) })
    .locator('+ dd');

/** The date a token table shows for an expiry. */
const shownDate = (time: string) =>
  new Date(time).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const tab = (
  page: Page,
  name: 'Overview' | 'Access tokens' | 'Ingress gateway',
) => page.getByRole('button', { name, exact: true }).click();

async function openDetail(page: Page, address: AppAddress) {
  await navigateTo(page, `${LIST_PATH}/${address.fieldId}`);
  await expect(
    page.getByRole('heading', { name: address.subdomain, exact: true }),
  ).toBeVisible();
}

/** The same app at another name or domain. */
const at = (
  address: AppAddress,
  subdomain: string,
  endpoint = address.endpoint,
): AppAddress => ({
  ...address,
  subdomain,
  endpoint,
  host: `${subdomain}.${endpoint.domain}`,
});

/** The app answers at the address. */
async function expectApp(address: AppAddress, token?: string) {
  await expect
    .poll(() => addressStatus(address, token), { timeout: 60_000 })
    .toBe(200);
  const answer = await getAddress(
    address.endpoint,
    address.host,
    '/',
    token ? { Authorization: `Bearer ${token}` } : {},
  );
  expect(answer.body).toBe(appBody(address));
}

/** Picks the one option the search of an open select leaves. */
async function pickFound(page: Page, text: string) {
  await page.getByRole('combobox', { name: 'Search options' }).fill(text);
  // The server answers the search; a click before that can miss the option.
  const options = page.getByRole('option');
  await expect(options).toHaveCount(1);
  await expect(options).toContainText(text);
  await options.click();
}

/** Opens the move dialog and asks for the move to the group. */
async function moveTo(page: Page, groupName: string) {
  await page.getByRole('button', { name: 'Move', exact: true }).click();
  const dialog = page.getByRole('dialog', {
    name: 'Move to another ingress gateway group',
  });
  await dialog
    .getByRole('combobox', { name: /ingress gateway group/i })
    .click();
  await pickFound(page, groupName);
  await dialog.getByRole('button', { name: 'Move', exact: true }).click();
  await expect(dialog).toBeHidden();
}

/** The dialog that issues a token. */
const issueDialog = (page: Page) =>
  page
    .getByRole('dialog')
    .filter({ hasText: 'It works on every address of this app.' });

/**
 * The token of the dialog that shows it once, which it closes: a failure after
 * this has no token on screen to record.
 */
async function takeIssuedToken(page: Page) {
  const dialog = page
    .getByRole('dialog')
    .filter({ hasText: 'The access token was created.' });
  await expect(dialog).toBeVisible();
  // Read and blanked in one step, so no failure after this records the text.
  const token = await dialog.locator('code').evaluate((code) => {
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    let text = '';
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      text += node.data;
      node.data = '';
    }
    return text;
  });
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  // Only whether it looks like one: the text is not for a failure message.
  expect(/^[0-9a-f-]{36}\.[^.\s]+$/.test(token)).toBe(true);
  return token;
}

/** Deletes the token of the row, typing what the dialog asks for. */
async function deleteToken(page: Page, fieldId: string) {
  await rowOf(page, fieldId)
    .getByRole('button', { name: 'Delete access token' })
    .click();
  const dialog = page
    .getByRole('dialog')
    .filter({ hasText: 'Programs that use this token' });
  await dialog.getByRole('textbox').fill('delete');
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(rowOf(page, fieldId)).toHaveCount(0);
}

test(
  'User can open the list of app addresses',
  { tag: ['@scenario', '@sc:app-address.list'], annotation: LIST },
  async ({ page, request, cleanup }) => {
    const { account, sessionName, sessionId, addresses } =
      await createAppSession(cleanup, [
        { set: 'A', port: 8000 },
        { set: 'AUTH', port: 8001 },
      ]);
    await signIn(page, request, account);

    await navigateTo(page, LIST_PATH);

    const frontends = await listFrontends(account, sessionId);
    expect(frontends).toHaveLength(2);
    // One row with a link for each address: the account has no other.
    await expect(
      page.getByRole('row').filter({ has: page.getByRole('link') }),
    ).toHaveCount(2);
    for (const { fieldId } of addresses) {
      const frontend = frontends.find((f) => f.fieldId === fieldId)!;
      expect(frontend.entityId).toBe(sessionId);
      const row = linkRow(page, frontend.url!);
      await expect(
        row.getByRole('link', { name: frontend.url!, exact: true }),
      ).toHaveAttribute('href', new RegExp(`/app-addresses/${fieldId}$`));
      await expect(row).toContainText(sessionName);
      await expect(row).toContainText(`Session, ${frontend.appName}`);
      await expect(row).toContainText(frontend.ingressGatewayGroupName);
      await expect(row).toContainText(
        frontend.ingressGatewayGroupPurpose === 'PUBLIC'
          ? 'Public'
          : 'Authentication required',
      );
      await expect(row).toContainText('Applied');
    }
  },
);

test(
  'User can find and delete the access tokens of the project',
  { tag: ['@scenario', '@sc:app-address.list-tokens'], annotation: LIST },
  async ({ page, request, cleanup }) => {
    const { account, sessionName, addresses } = await createAppSession(
      cleanup,
      [{ set: 'AUTH', port: 8001 }],
    );
    const [address] = addresses;
    const shared = await createToken(account, address.ingressId);
    const personal = await createToken(account, address.ingressId, 'personal');
    await signIn(page, request, account);

    await navigateTo(page, `${LIST_PATH}?tab=access-tokens`);

    const sharedRow = rowOf(page, shared.fieldId);
    await expect(sharedRow).toContainText(sessionName);
    await expect(sharedRow).toContainText('Session, 8001');
    await expect(
      sharedRow.getByRole('link', { name: address.url, exact: true }),
    ).toBeVisible();
    await expect(sharedRow).toContainText(shownDate(shared.expiresAt));
    await expect(rowOf(page, personal.fieldId)).toHaveCount(0);

    await page.getByRole('radio', { name: 'Per user' }).click();
    await expect(rowOf(page, personal.fieldId)).toContainText(account.email);
    await expect(rowOf(page, shared.fieldId)).toHaveCount(0);

    await deleteToken(page, personal.fieldId);
    const left = await listTokens(account, address.ingressId);
    expect(left.map((token) => token.fieldId)).toEqual([shared.fieldId]);
  },
);

test(
  'User can issue an access token from the list of app addresses',
  {
    tag: ['@scenario', '@sc:app-address.issue-token-from-list'],
    annotation: LIST,
  },
  async ({ page, request, cleanup }) => {
    const { account, sessionName, addresses } = await createAppSession(
      cleanup,
      [{ set: 'AUTH', port: 8001 }],
    );
    const [address] = addresses;
    await signIn(page, request, account);
    await navigateTo(page, `${LIST_PATH}?tab=access-tokens`);

    await page.getByRole('button', { name: 'Create access token' }).click();
    const dialog = issueDialog(page);
    await dialog.getByRole('combobox', { name: 'App' }).click();
    await page.getByRole('option').filter({ hasText: sessionName }).click();
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await takeIssuedToken(page);

    const tokens = await listTokens(account, address.ingressId);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].userId).toBeNull();
    const row = rowOf(page, tokens[0].fieldId);
    await expect(row).toContainText(sessionName);
    await expect(row).toContainText(shownDate(tokens[0].expiresAt));
  },
);

test(
  'User can view an app address',
  { tag: ['@scenario', '@sc:app-address.view'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const { account, sessionName, sessionId, addresses } =
      await createAppSession(cleanup, [{ set: 'A', port: 8000 }]);
    const [address] = addresses;
    const [frontend] = await listFrontends(account, sessionId);
    await signIn(page, request, account);

    await openDetail(page, address);

    await expect(field(page, 'Target')).toContainText(sessionName);
    await expect(field(page, 'Target')).toContainText('Session');
    await expect(field(page, 'App')).toHaveText(frontend.appName);
    await expect(field(page, 'Access')).toHaveText('Public');
    await expect(field(page, 'Port')).toHaveText(String(frontend.port));
    await expect(field(page, 'Status')).toHaveText('Applied');

    await tab(page, 'Ingress gateway');
    await expect(field(page, 'Ingress gateway group')).toHaveText(
      frontend.ingressGatewayGroupName,
    );
    await expect(field(page, 'Purpose')).toHaveText('Public');
    await expect(field(page, 'Domain')).toHaveText(
      `*.${address.endpoint.domain}`,
    );

    await tab(page, 'Overview');
    const popup = page.waitForEvent('popup');
    // Not exact: the name of an external link also says it opens a new tab.
    await page.getByRole('link', { name: frontend.url! }).click();
    await expect((await popup).locator('body')).toHaveText(
      appBody(address).trim(),
    );
  },
);

test(
  'User can edit an app address',
  { tag: ['@scenario', '@sc:app-address.edit'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const { account, deploymentId, address } = await createAppDeployment(
      cleanup,
      'A',
    );
    const renamed = at(address, `${address.subdomain}-new`);
    await signIn(page, request, account);

    await openDetail(page, address);
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Edit address' });
    await dialog
      .getByRole('textbox', { name: 'Address name' })
      .fill(renamed.subdomain);
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();

    await expect(
      page.getByRole('heading', { name: renamed.subdomain, exact: true }),
    ).toBeVisible();
    // The worker looks again after 45 seconds.
    await expect(field(page, 'Status')).toHaveText('Applied', {
      timeout: 90_000,
    });
    const [frontend] = await listFrontends(account, deploymentId);
    expect(frontend).toMatchObject({
      subdomain: renamed.subdomain,
      url: `https://${renamed.host}`,
      previousAddress: null,
    });
    await expect(page.getByRole('link', { name: frontend.url! })).toBeVisible();
    await expectApp(renamed);
    await expect
      .poll(() => addressStatus(address), { timeout: 60_000 })
      .toBe(404);
  },
);

test(
  'User can move an app address to another ingress gateway group',
  { tag: ['@scenario', '@sc:app-address.move'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const target = requireAddress('B');
    const { account, deploymentId, address } = await createAppDeployment(
      cleanup,
      'A',
    );
    const moved = at(address, address.subdomain, target);
    const group = await ingressGatewayGroup(target.domain);
    await signIn(page, request, account);

    await openDetail(page, address);
    await moveTo(page, group.name);

    // The worker looks again after 45 seconds.
    await expect(field(page, 'Status')).toHaveText('Applied', {
      timeout: 90_000,
    });
    await expect(
      page.getByRole('link', { name: `https://${moved.host}` }),
    ).toBeVisible();
    await tab(page, 'Ingress gateway');
    await expect(field(page, 'Ingress gateway group')).toHaveText(group.name);
    await expect(field(page, 'Domain')).toHaveText(`*.${target.domain}`);
    const [frontend] = await listFrontends(account, deploymentId);
    expect(frontend).toMatchObject({
      ingressGatewayGroupName: group.name,
      url: `https://${moved.host}`,
      previousAddress: null,
    });
    await expectApp(moved);
    await expect
      .poll(() => addressStatus(address), { timeout: 60_000 })
      .toBe(404);
  },
);

test(
  'User can see the previous address while an app address moves',
  { tag: ['@scenario', '@sc:app-address.view-previous'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const target = await createUnappliedGroup(cleanup);
    const { account, deploymentId, address } = await createAppDeployment(
      cleanup,
      'A',
    );
    const [before] = await listFrontends(account, deploymentId);
    await signIn(page, request, account);

    await openDetail(page, address);
    await moveTo(page, target.name);

    // The reason shows that the worker has tried, and the move stays so.
    await expect
      .poll(
        async () => {
          const [{ state, failureReason }] = await listFrontends(
            account,
            deploymentId,
          );
          return [state, failureReason];
        },
        { timeout: 90_000 },
      )
      .toEqual([
        'PENDING',
        'the ext_authz settings of the ingress gateway are not applied',
      ]);
    const [frontend] = await listFrontends(account, deploymentId);
    expect(frontend).toMatchObject({
      ingressGatewayGroupName: target.name,
      url: before.url,
      previousAddress: {
        ingressGatewayGroupName: before.ingressGatewayGroupName,
        subdomain: address.subdomain,
        port: before.port,
      },
    });
    await openDetail(page, address);
    await expect(
      page.getByText(
        'The previous address stays reachable until the new one is applied.',
      ),
    ).toBeVisible();
    await expect(
      page.getByText(
        `Previous address in ${before.ingressGatewayGroupName} (Public).`,
      ),
    ).toContainText(`those of the new address in ${target.name}.`);
    await expect(field(page, 'Status')).toHaveText('Pending');
    await expect(field(page, 'Access')).toHaveText('Authentication required');
    await expect(page.getByRole('link', { name: before.url! })).toBeVisible();
    await expectApp(address);
  },
);

test(
  'User can release an app address',
  { tag: ['@scenario', '@sc:app-address.release'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const { account, deploymentId, address } = await createAppDeployment(
      cleanup,
      'A',
    );
    await signIn(page, request, account);

    await openDetail(page, address);
    await page.getByRole('button', { name: 'Release', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Release address' });
    await dialog.getByRole('textbox').fill(address.subdomain);
    await dialog.getByRole('button', { name: 'Release', exact: true }).click();

    // The page leaves for the deployment once the address is gone.
    await expect(page).toHaveURL(new RegExp(`/deployments/${deploymentId}`), {
      timeout: 120_000,
    });
    expect(await listFrontends(account, deploymentId)).toEqual([]);
    await expect
      .poll(() => addressStatus(address), { timeout: 60_000 })
      .toBe(404);
    await navigateTo(page, LIST_PATH);
    await expect(
      page.getByRole('columnheader', { name: 'Address' }),
    ).toBeVisible();
    await expect(linkRow(page, address.url)).toHaveCount(0);
  },
);

test(
  'User can view the access tokens of an app',
  { tag: ['@scenario', '@sc:app-address.view-tokens'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const { account, addresses } = await createAppSession(cleanup, [
      { set: 'AUTH', port: 8001 },
    ]);
    const [address] = addresses;
    const shared = await createToken(account, address.ingressId);
    const personal = await createToken(account, address.ingressId, 'personal');
    await signIn(page, request, account);

    await openDetail(page, address);
    await tab(page, 'Access tokens');

    await expect(rowOf(page, shared.fieldId)).toContainText(
      shownDate(shared.expiresAt),
    );
    await expect(rowOf(page, personal.fieldId)).toHaveCount(0);
    await page.getByRole('radio', { name: 'Per user' }).click();
    const personalRow = rowOf(page, personal.fieldId);
    await expect(personalRow).toContainText(account.email);
    await expect(personalRow).toContainText(shownDate(personal.expiresAt));
    await expect(rowOf(page, shared.fieldId)).toHaveCount(0);
  },
);

test(
  'User can delete an access token of an app',
  { tag: ['@scenario', '@sc:app-address.delete-token'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const { account, addresses } = await createAppSession(cleanup, [
      { set: 'AUTH', port: 8001 },
    ]);
    const [address] = addresses;
    const { token, fieldId } = await createToken(account, address.ingressId);
    // A token call can answer 503 until the app is ready.
    await expect
      .poll(() => addressStatus(address, token), { timeout: 60_000 })
      .toBe(200);
    await signIn(page, request, account);

    await openDetail(page, address);
    await tab(page, 'Access tokens');
    await deleteToken(page, fieldId);

    expect(await listTokens(account, address.ingressId)).toEqual([]);
    await expect.poll(() => addressStatus(address, token)).toBe(401);
  },
);

test(
  'User can issue a personal access token of an app',
  {
    tag: ['@scenario', '@sc:app-address.issue-personal-token'],
    annotation: DETAIL,
  },
  async ({ page, request, cleanup }) => {
    const { account, addresses } = await createAppSession(cleanup, [
      { set: 'AUTH', port: 8001 },
    ]);
    const [address] = addresses;
    await signIn(page, request, account);

    await openDetail(page, address);
    await tab(page, 'Access tokens');
    await page.getByRole('button', { name: 'Create access token' }).click();
    const dialog = issueDialog(page);
    await dialog.getByRole('radio', { name: 'Per user' }).click();
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    const token = await takeIssuedToken(page);

    // The app may answer 503 until it is ready.
    await expectApp(address, token);
    const tokens = await listTokens(account, address.ingressId);
    expect(tokens.map(({ userId }) => userId)).toEqual([account.userId]);
    // The list moves to the kind that was issued.
    const row = rowOf(page, tokens[0].fieldId);
    await expect(row).toContainText(account.email);
    await expect(row).toContainText(shownDate(tokens[0].expiresAt));
  },
);

test(
  'User can issue an access token of an app',
  { tag: ['@scenario', '@sc:app-address.issue-token'], annotation: DETAIL },
  async ({ page, request, cleanup }) => {
    const { account, addresses } = await createAppSession(cleanup, [
      { set: 'AUTH', port: 8001 },
    ]);
    const [address] = addresses;
    const refused = await getAddress(address.endpoint, address.host);
    expect(refused.status).toBe(401);
    expect(refused.body).not.toContain(appBody(address));
    await signIn(page, request, account);

    await openDetail(page, address);
    await tab(page, 'Access tokens');
    await page.getByRole('button', { name: 'Create access token' }).click();
    await issueDialog(page)
      .getByRole('button', { name: 'Create', exact: true })
      .click();
    const token = await takeIssuedToken(page);

    // A token call can answer 503 until the app is ready.
    await expect
      .poll(
        () =>
          getAddress(address.endpoint, address.host, '/', {
            Authorization: `Bearer ${token}`,
          }).then(
            ({ status, body }) => ({ status, body }),
            (error: Error) => error.message,
          ),
        { timeout: 60_000 },
      )
      .toEqual({ status: 200, body: appBody(address) });
    const tokens = await listTokens(account, address.ingressId);
    expect(tokens).toHaveLength(1);
    await expect(rowOf(page, tokens[0].fieldId)).toContainText(
      shownDate(tokens[0].expiresAt),
    );
  },
);

test(
  'User can share an app from its address',
  { tag: ['@scenario', '@sc:app-address.share'], annotation: DETAIL },
  async ({ page, request, browser, cleanup }) => {
    const other = await createAccount(cleanup);
    const { account, deploymentName, address } = await createAppDeployment(
      cleanup,
      'A',
    );
    cleanup(() => withdrawShares(account, address.ingressId));
    const { myProjects } = await apiGql<{
      myProjects: { items: { name: string; type: string }[] };
    }>(`{ myProjects(limit: 100) { items { name type } } }`, {}, other);
    const personal = myProjects.items.find((p) => p.type === 'PERSONAL')!;
    const readAsOther = () =>
      apiGql<{ ingressFrontend: { url: string } | null }>(
        `query ($id: UUID!) { ingressFrontend(id: $id) { url } }`,
        { id: address.fieldId },
        other,
      );
    await expect(readAsOther()).rejects.toThrow();
    await signIn(page, request, account);

    await openDetail(page, address);
    await page.getByRole('button', { name: 'Share', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Share app' });
    await dialog.getByRole('combobox', { name: 'Email' }).click();
    await pickFound(page, other.email);
    await dialog.getByRole('button', { name: 'Invite' }).click();

    await expect(
      dialog.getByRole('row').filter({ hasText: other.email }),
    ).toContainText('Pending');
    const shares = await listShares(account, address.ingressId);
    expect(shares).toMatchObject([
      { status: 'PENDING', recipientEntityId: other.userId },
    ]);

    const context = await browser.newContext();
    cleanup(() => context.close());
    const otherPage = await context.newPage();
    await signIn(otherPage, context.request, other);
    const listPath = `project/${personal.name}/app-addresses`;
    await navigateTo(otherPage, listPath);
    await otherPage.getByRole('button', { name: 'View invitations' }).click();
    const invitations = otherPage.getByRole('dialog', {
      name: 'Invited apps',
    });
    await expect(invitations).toContainText(deploymentName);
    await expect(invitations).toContainText(account.email);
    await invitations.getByRole('button', { name: 'Accept' }).click();
    await expect(
      invitations.getByRole('button', { name: 'Accept' }),
    ).toHaveCount(0);

    expect(await listShares(account, address.ingressId)).toMatchObject([
      { status: 'ACCEPTED', recipientEntityId: other.userId },
    ]);
    expect((await readAsOther()).ingressFrontend?.url).toBe(address.url);
    await navigateTo(otherPage, `${listPath}?tab=shared`);
    const shared = rowOf(otherPage, deploymentName);
    await expect(shared.getByRole('link', { name: address.url })).toBeVisible();
    await shared.getByRole('link', { name: 'Details' }).click();
    await expect(
      otherPage.getByRole('heading', {
        name: address.subdomain,
        exact: true,
      }),
    ).toBeVisible();
    await expect(field(otherPage, 'Status')).toHaveText('Applied');
    await expect(
      otherPage.getByRole('link', { name: address.url }),
    ).toBeVisible();
  },
);
