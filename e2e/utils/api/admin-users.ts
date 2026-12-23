// Admin-side user helpers for the e2e/admin/ specs; shared bits live in ../admin-api.ts.
import { createAdminApiContext, gqlAdmin, purgeUserViaApi } from '../admin-api';
import { isAnonymousRateLimit, loginProblem } from '../login-state';
import { loginAsAdmin, webServerEndpoint } from '../test-util';
import { usersTabButton } from '../user-profile-util';
import {
  expect,
  request,
  type APIRequestContext,
  type Page,
} from '@playwright/test';

/** Signs in as admin straight into the Users tab (`path` may add a query) and waits for its list. */
export async function loginToAdminUsersPage(
  page: Page,
  apiRequest: APIRequestContext,
  path = 'credential?tab=users',
): Promise<void> {
  await loginAsAdmin(page, apiRequest, { path });
  await expect(usersTabButton(page)).toBeVisible({ timeout: 20000 });
  await expect(
    page.getByRole('radio', { name: 'Active', exact: true }),
  ).toBeVisible({ timeout: 20000 });
}

/** Sets a user's status (`active` / `inactive`) through `modify_user`. */
export async function setUserStatusViaApi(
  api: APIRequestContext,
  email: string,
  status: 'active' | 'inactive',
): Promise<void> {
  const { modify_user } = await gqlAdmin<{
    modify_user: { ok: boolean; msg: string } | null;
  }>(
    api,
    `mutation($email: String!, $props: ModifyUserInput!) {
      modify_user(email: $email, props: $props) { ok msg }
    }`,
    { email, props: { status } },
  );
  if (!modify_user?.ok) {
    throw new Error(`modify_user(${status}) failed: ${modify_user?.msg}`);
  }
}

/** Purges every given user that exists. Never throws, so teardown keeps the test's own result. */
export async function purgeUsersViaApi(emails: string[]): Promise<void> {
  if (emails.length === 0) return;
  let api: APIRequestContext | undefined;
  try {
    api = await createAdminApiContext();
    for (const email of emails) {
      await purgeUserViaApi(api, email).catch((error) =>
        console.warn(`could not purge ${email}:`, error),
      );
    }
  } catch (error) {
    console.warn(`could not purge ${emails.join(', ')}:`, error);
  } finally {
    await api?.dispose();
  }
}

/**
 * Whether the webserver accepts `email` / `password`, by a `/server/login`
 * POST from a throwaway context that signs out again. Leaves the page alone.
 */
export async function canLogInViaApi(
  email: string,
  password: string,
): Promise<boolean> {
  const api = await request.newContext({ baseURL: webServerEndpoint });
  try {
    const res = await api.post('/server/login', {
      data: { username: email, password },
    });
    const body = await res.json().catch(() => ({}));
    const { type, title } = loginProblem(body);
    if (isAnonymousRateLimit(res.status(), type, title)) {
      throw new Error(`[login] rate limited (429) on API login check`);
    }
    const ok = res.ok() && body?.authenticated === true;
    if (ok) await api.post('/server/logout').catch(() => undefined);
    return ok;
  } finally {
    await api.dispose();
  }
}

/** The manager's labelable entity types; `[]` on a manager without `entityTypes`. */
export async function listLabelableEntityTypesViaApi(
  api: APIRequestContext,
): Promise<string[]> {
  try {
    const { entityTypes } = await gqlAdmin<{
      entityTypes: Array<{ name: string }> | null;
    }>(api, `query { entityTypes { name } }`);
    return (entityTypes ?? []).map(({ name }) => name);
  } catch (error) {
    // gqlAdmin JSON-stringifies the errors, so a double quote arrives escaped.
    if (/Cannot query field \\?['"]entityTypes\\?['"]/.test(String(error))) {
      return [];
    }
    throw error;
  }
}

/** The user's `allowed_client_ip` list as the manager stores it. */
export async function getAllowedClientIpsViaApi(
  api: APIRequestContext,
  email: string,
): Promise<string[]> {
  const data = await gqlAdmin<{
    user: { allowed_client_ip: string[] | null } | null;
  }>(
    api,
    `query($email: String) { user(email: $email) { allowed_client_ip } }`,
    {
      email,
    },
  );
  return data.user?.allowed_client_ip ?? [];
}
