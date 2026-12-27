// Scenario tests of the Login feature (rules: e2e/README.md).
import { apiGql, gql, purgeUser, test } from '../../utils/scenario-api';
import {
  fillLoginEndpoint,
  loginAsUser,
  loginEndpointRow,
  seedStoredApiEndpoint,
  skipAdminViewSwitchTours,
  userInfo,
  webServerEndpoint,
  webuiEndpoint,
} from '../../utils/test-util';
import { expect, type Page } from '@playwright/test';
import { createHash, randomUUID } from 'crypto';
import { createServer } from 'http';
import type { AddressInfo } from 'net';

const DASHBOARD = {
  type: 'route',
  description: '/project/:projectName/dashboard',
};
const tags = (name: string, ...more: string[]) => [
  '@scenario',
  `@sc:${name}`,
  ...more,
];

type Cleanup = (remove: () => Promise<unknown>) => void;

/** A user of this test's own, purged when the test ends. */
async function createAccount(
  cleanup: Cleanup,
  fields: Record<string, unknown> = {},
) {
  const name = `e2e-login-${randomUUID().slice(0, 8)}`;
  const account = { email: `${name}@lablup.com`, password: `Aa1!${name}` };
  const { myUser } = await apiGql<{ myUser: { domainId: string } }>(
    '{ myUser { domainId } }',
  );
  const { createUser } = await apiGql<{ createUser: { entityId: string } }>(
    `mutation ($input: CreateUserInput!) {
       createUser(input: $input) { entityId }
     }`,
    {
      input: {
        domainId: myUser.domainId,
        username: name,
        ...account,
        ...fields,
      },
    },
  );
  cleanup(() => purgeUser(createUser.entityId));
  return { ...account, id: createUser.entityId };
}

/** A POST to the v2 webserver from outside the page. */
const post = (path: string, body: unknown, cookie?: string) =>
  fetch(`${webServerEndpoint}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie && { Cookie: cookie }),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });

/** The login form of the server, as a visitor reaches it. */
async function openLoginForm(page: Page) {
  await skipAdminViewSwitchTours(page);
  await page.goto(webuiEndpoint);
  await fillLoginEndpoint(page, webServerEndpoint);
}

async function submitLoginForm(
  page: Page,
  { email, password }: { email: string; password: string },
) {
  await page.getByLabel('Email or Username').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}

/** The app is up and its user menu names this account. */
async function expectSignedIn(page: Page, email: string) {
  await page.getByTestId('user-dropdown-button').click();
  // An account without a full name shows its email twice.
  await expect(
    page.getByRole('menuitem', { name: email, exact: true }).first(),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  const { myUser } = await gql<{ myUser: { email: string } }>(
    page,
    '{ myUser { email } }',
  );
  expect(myUser.email).toBe(email);
}

async function logOut(page: Page) {
  await page.getByTestId('user-dropdown-button').click();
  await page.getByRole('menuitem', { name: 'Log Out' }).click();
  await expect(
    page
      .getByLabel('Email or Username')
      .or(page.getByTestId('login-endpoint-step-input'))
      .first(),
  ).toBeVisible();
}

test.describe('Login scenarios', { tag: ['@login'] }, () => {
  test(
    'A user can sign in with the server address and account',
    { tag: tags('login.password'), annotation: DASHBOARD },
    async ({ page }) => {
      await openLoginForm(page);
      await submitLoginForm(page, userInfo.user);

      await expect(page).toHaveURL(/\/project\/[^/]+\/dashboard/);
      await expectSignedIn(page, userInfo.user.email);
    },
  );

  test(
    'A user with a wrong password is refused and sees why',
    { tag: tags('login.wrong-password'), annotation: DASHBOARD },
    async ({ page, cleanup }) => {
      const account = await createAccount(cleanup);

      await openLoginForm(page);
      await submitLoginForm(page, { ...account, password: 'Wrong-pass-1!' });

      await expect(
        page.getByText('Login information mismatch. Check your information'),
      ).toBeVisible();
      await expect(page.getByTestId('user-dropdown-button')).toBeHidden();
    },
  );

  test(
    'A user with an inactive account is refused and sees why',
    { tag: tags('login.inactive-account'), annotation: DASHBOARD },
    async ({ page, cleanup }) => {
      const account = await createAccount(cleanup, { isActive: false });

      await openLoginForm(page);
      await submitLoginForm(page, account);

      await expect(
        page.getByText('the login method rejects the account'),
      ).toBeVisible();
      await expect(page.getByTestId('user-dropdown-button')).toBeHidden();
    },
  );

  test.fixme(
    'A user who has not verified their email is refused and sees why',
    {
      tag: tags('login.unverified-email'),
      annotation: [
        DASHBOARD,
        {
          type: 'fixme',
          description:
            'Product defect: the v2 manager answers an unverified account with the reason it gives an inactive one, so the screen never asks to verify the email.',
        },
      ],
    },
    async ({ page, cleanup }) => {
      const account = await createAccount(cleanup, { emailVerified: false });

      await openLoginForm(page);
      await submitLoginForm(page, account);

      await expect(
        page.getByText('Email verification is required.'),
      ).toBeVisible();
      await expect(page.getByTestId('user-dropdown-button')).toBeHidden();
    },
  );

  test(
    'A user blocked after repeated failures sees why',
    { tag: tags('login.blocked'), annotation: DASHBOARD },
    async ({ page, cleanup }) => {
      const account = await createAccount(cleanup);
      // The block counts per login name and client address, so it holds only
      // this test's account.
      for (let i = 0; i < 10; i++) {
        const response = await post('/api/v2/auth/login', {
          slug: 'password',
          username: account.email,
          password: 'Wrong-pass-1!',
        });
        expect(response.status).toBe(401);
      }

      await openLoginForm(page);
      await submitLoginForm(page, account);

      await expect(
        page.getByText('There have been too many login failures'),
      ).toBeVisible();
      await expect(page.getByTestId('user-dropdown-button')).toBeHidden();
    },
  );

  test(
    'A user can retry when the account information cannot be read',
    { tag: tags('login.retry-account-info', '@mock'), annotation: DASHBOARD },
    async ({ page, cleanup }) => {
      const account = await createAccount(cleanup);
      // The server cannot be made to fail this one query: its first answer
      // after the sign-in is replaced.
      let failed = false;
      await page.route('**/admin/gql', async (route) => {
        const query = route.request().postData() ?? '';
        if (failed || !query.includes('query loginSessionAuthMyUserQuery')) {
          return route.fallback();
        }
        failed = true;
        await route.fulfill({
          json: {
            data: { myUser: null },
            errors: [{ message: 'e2e: account information unavailable' }],
          },
        });
      });

      await openLoginForm(page);
      await submitLoginForm(page, account);
      const dialog = page.getByRole('dialog', {
        name: "Couldn't load your account information",
      });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: 'Retry' }).click();

      await expectSignedIn(page, account.email);
    },
  );

  test(
    'A user can sign out and return to the login screen',
    { tag: tags('login.logout'), annotation: DASHBOARD },
    async ({ page, request }) => {
      await loginAsUser(page, request);

      await logOut(page);

      // The server session ended too: a reload stays on the login screen.
      await page.reload();
      await expect(
        page
          .getByLabel('Email or Username')
          .or(page.getByTestId('login-endpoint-step-input'))
          .first(),
      ).toBeVisible();
      await expect(gql(page, '{ myUser { email } }')).rejects.toThrow();
    },
  );

  test(
    'A user can pick and remove a saved server address',
    { tag: tags('login.endpoint-history'), annotation: DASHBOARD },
    async ({ page }) => {
      const stale = 'http://e2e-stale.invalid:8090';
      // A sign-in saves its server; a second, dead address joins the list.
      await openLoginForm(page);
      await submitLoginForm(page, userInfo.user);
      await expectSignedIn(page, userInfo.user.email);
      const key = 'backendaiwebui.settings.user.endpoints';
      await page.evaluate(
        ([key, stale]) => {
          const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
          localStorage.setItem(key, JSON.stringify([...saved, stale]));
        },
        [key, stale],
      );
      await logOut(page);
      await page.reload();

      await page.getByTestId('login-change-endpoint').click();
      const input = page.getByTestId('login-endpoint-step-input');
      await input.click();
      const history = page.getByRole('list', { name: 'Endpoint History' });
      await expect(history.getByText(stale)).toBeVisible();

      await history.getByRole('button', { name: `Delete: ${stale}` }).click();
      await expect(history.getByText(stale)).toHaveCount(0);

      await input.fill('');
      await history
        .getByRole('button', { name: webServerEndpoint, exact: true })
        .click();
      await expect(input).toHaveValue(webServerEndpoint);
      await page.getByTestId('login-endpoint-step-continue').click();
      await expect(loginEndpointRow(page)).toContainText(webServerEndpoint);
      expect(
        await page.evaluate((key) => localStorage.getItem(key), key),
      ).not.toContain(stale);
    },
  );

  test(
    'A user can change an expired password and sign in',
    { tag: tags('login.expired-password'), annotation: DASHBOARD },
    async ({ page, cleanup }) => {
      const account = await createAccount(cleanup, {
        needPasswordChange: true,
      });
      const password = `Bb2!${account.password}`;

      await openLoginForm(page);
      await submitLoginForm(page, account);
      await expect(
        page.getByText('Please change your password.'),
      ).toBeVisible();
      await page.getByLabel('New Password', { exact: true }).fill(password);
      await page.getByLabel('New password (again)').fill(password);
      await page.getByRole('button', { name: 'Update' }).click();

      await expectSignedIn(page, account.email);
      // The server takes the new password and not the old one.
      const login = (password: string) =>
        post('/api/v2/auth/login', {
          slug: 'password',
          username: account.email,
          password,
        });
      expect((await (await login(password)).json()).status).toBe(
        'authenticated',
      );
      expect((await login(account.password)).status).toBe(401);
    },
  );

  test(
    'A user can end the sign-in on another device and sign in',
    { tag: tags('login.concurrent'), annotation: DASHBOARD },
    async ({ page, cleanup }) => {
      const { adminCreateResourcePolicy: policy } = await apiGql<{
        adminCreateResourcePolicy: { entityId: string };
      }>(
        `mutation ($input: CreateResourcePolicyInput!) {
           adminCreateResourcePolicy(input: $input) { entityId }
         }`,
        {
          input: {
            name: `e2e-login-limit-${randomUUID().slice(0, 8)}`,
            totalResourceSlots: [],
            maxConcurrentLogins: 1,
          },
        },
      );
      // Registered before the user, so it is removed after the user is.
      cleanup(() =>
        expect(async () => {
          await apiGql(
            `mutation ($id: UUID!) {
               purgeResourcePolicy(id: $id) { entityId }
             }`,
            { id: policy.entityId },
          );
        }).toPass({ timeout: 30_000 }),
      );
      const account = await createAccount(cleanup);
      await apiGql(
        `mutation ($id: UUID!, $input: UpdateUserInput!) {
           updateUser(id: $id, input: $input) { entityId }
         }`,
        { id: account.id, input: { resourcePolicyId: policy.entityId } },
      );
      // The other device.
      const other = await post('/api/v2/auth/login', {
        slug: 'password',
        username: account.email,
        password: account.password,
      });
      const cookie = other.headers
        .getSetCookie()
        .find((value) => value.startsWith('bai_session='))!
        .split(';')[0];
      const otherDevice = () =>
        post('/api/admin/gql', { query: '{ myUser { email } }' }, cookie);
      expect((await otherDevice()).status).toBe(200);

      await openLoginForm(page);
      await submitLoginForm(page, account);
      const dialog = page.getByRole('alertdialog', {
        name: 'Logged in elsewhere',
      });
      await dialog.getByRole('button', { name: 'Login' }).click();

      await expectSignedIn(page, account.email);
      expect((await otherDevice()).status).toBe(401);
    },
  );

  test(
    'A user can switch accounts and sees the screen of the new account',
    { tag: tags('login.account-switch'), annotation: DASHBOARD },
    async ({ page, request }) => {
      await loginAsUser(page, request);
      await page.getByTestId('user-dropdown-button').click();
      const adminSwitch = page.getByRole('menuitem', {
        name: 'Switch to Admin Console',
      });
      // The menu is open, so the missing item is not one still to render.
      await expect(
        page.getByRole('menuitem', { name: 'Log Out' }),
      ).toBeVisible();
      await expect(adminSwitch).toBeHidden();
      await page.keyboard.press('Escape');

      await logOut(page);
      await fillLoginEndpoint(page, webServerEndpoint);
      await submitLoginForm(page, userInfo.domainAdmin);

      await expectSignedIn(page, userInfo.domainAdmin.email);
      await page.getByTestId('user-dropdown-button').click();
      await expect(adminSwitch).toBeVisible();
      await expect(
        page.getByRole('menuitem', { name: userInfo.user.email }),
      ).toHaveCount(0);
    },
  );

  test.fixme(
    'A user opening an address with an invalid token sees an error',
    {
      tag: tags('login.stoken-invalid'),
      annotation: [
        DASHBOARD,
        {
          type: 'fixme',
          description: 'Cannot run: The v2 server has no token login API.',
        },
      ],
    },
    async ({ page }) => {
      await seedStoredApiEndpoint(page);
      await page.goto(`${webuiEndpoint}/?sToken=e2e-invalid-${randomUUID()}`);

      await expect(
        page.getByText('Your sign-in token is not valid.'),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
      await expect(page.getByTestId('user-dropdown-button')).toBeHidden();
    },
  );

  test.fixme(
    'A user can sign in with an address that carries a token',
    {
      tag: ['@scenario', '@sc:login.stoken'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description: 'Cannot run: The v2 server has no token login API.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can sign in with a one-time password',
    {
      tag: ['@scenario', '@sc:login.totp'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description:
            'Cannot run: The local stack has no two-factor authentication set up.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can sign in through an external identity provider',
    {
      tag: ['@scenario', '@sc:login.external-provider'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description:
            'Cannot run: An external identity provider has to be set up.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A visitor can sign up for a new account',
    {
      tag: ['@scenario', '@sc:login.signup'],
      annotation: [
        { type: 'route', description: '/project/:projectName/dashboard' },
        {
          type: 'fixme',
          description:
            'Cannot run: Sign-up has to be turned on for the server.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can change the password from a password change link',
    {
      tag: ['@scenario', '@sc:login.change-password-link'],
      annotation: [
        { type: 'route', description: '/change-password' },
        {
          type: 'fixme',
          description:
            'Cannot run: v2 cannot use the password change link screen.',
        },
      ],
    },
    async () => {},
  );

  test.fixme(
    'A user can verify their email from a verification link',
    {
      tag: ['@scenario', '@sc:login.verify-email-link'],
      annotation: [
        { type: 'route', description: '/verify-email' },
        {
          type: 'fixme',
          description:
            'Cannot run: v2 cannot use the email verification screen.',
        },
      ],
    },
    async () => {},
  );

  test(
    'A user can confirm the login request of another service and return to it',
    {
      tag: tags('login.approve-service'),
      annotation: { type: 'route', description: '/interactive-login' },
    },
    async ({ page, request }) => {
      // The other service: its page is all that is made up here.
      const service = 'https://e2e-service.invalid';
      await page.route(`${service}/**`, (route) =>
        route.fulfill({ contentType: 'text/html', body: '<h1>Done</h1>' }),
      );
      await loginAsUser(page, request);

      const query = new URLSearchParams({
        callback: `${service}/done?ticket=1`,
        name: 'e2e-service',
      });
      await page.goto(`${webuiEndpoint}/interactive-login?${query}`);
      await expect(page.getByText(userInfo.user.email)).toBeVisible();
      await expect(
        page.getByText('e2e-service', { exact: true }),
      ).toBeVisible();
      await expect(page.getByText(service, { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Login', exact: true }).click();

      await expect(page).toHaveURL(`${service}/done?ticket=1`);
      await expect(page.getByRole('heading', { name: 'Done' })).toBeVisible();
    },
  );

  test.fixme(
    'A user can approve a CLI login in the browser',
    {
      tag: tags('login.approve-cli'),
      annotation: [
        { type: 'route', description: '/cli-login' },
        {
          type: 'fixme',
          description:
            'Product defect: under the v2 manager the page hands the CLI an empty session id, so the CLI cannot sign in.',
        },
      ],
    },
    async ({ page, request, cleanup }) => {
      // The CLI's side: it listens on the loopback address for the hand-off.
      let handOff: Record<string, string> | undefined;
      const cli = createServer((incoming, answer) => {
        answer.setHeader('Access-Control-Allow-Origin', '*');
        answer.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        answer.setHeader('Access-Control-Allow-Private-Network', 'true');
        if (incoming.method !== 'POST') return answer.end();
        let body = '';
        incoming.on('data', (chunk) => (body += chunk));
        incoming.on('end', () => {
          handOff = JSON.parse(body);
          answer.setHeader('Content-Type', 'application/json');
          answer.end(JSON.stringify({ ok: true }));
        });
      });
      await new Promise<void>((resolve) => cli.listen(0, '127.0.0.1', resolve));
      cleanup(() => new Promise<void>((resolve) => cli.close(() => resolve())));
      const { port } = cli.address() as AddressInfo;
      const state = randomUUID();

      await loginAsUser(page, request);
      await page.goto(`${webuiEndpoint}/cli-login?port=${port}&state=${state}`);
      const code = createHash('sha256').update(state).digest('hex');
      await expect(page.getByText(userInfo.user.email)).toBeVisible();
      await expect(
        page.getByText(code.slice(0, 6).toUpperCase(), { exact: true }),
      ).toBeVisible();
      await page.getByRole('checkbox').check();
      await page.getByRole('button', { name: 'Hand off the session' }).click();

      await expect.poll(() => handOff?.state).toBe(state);
      expect(handOff?.email).toBe(userInfo.user.email);
      // What the CLI got has to sign it in.
      expect(handOff?.sessionId, 'the session handed to the CLI').toBeTruthy();
      const asCli = await post(
        '/api/admin/gql',
        { query: '{ myUser { email } }' },
        `bai_session=${handOff?.sessionId}`,
      );
      expect((await asCli.json()).data?.myUser?.email).toBe(
        userInfo.user.email,
      );
    },
  );
});
