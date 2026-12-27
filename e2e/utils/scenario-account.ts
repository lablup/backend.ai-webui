/**
 * Disposable accounts for the scenario tests whose state stays on the account
 * (preferences, profile, dashboard, SSH keys, login sessions). A shared
 * account is never changed.
 */
import { apiGql, purgeUser } from './scenario-api';
import { loginAsCreatedAccount } from './test-util';
import type { APIRequestContext, Page } from '@playwright/test';
import { randomBytes } from 'node:crypto';

export type Cleanup = (remove: () => Promise<unknown>) => void;

export interface ScenarioAccount {
  email: string;
  password: string;
  userId: string;
  /** The `default` project the account belongs to. */
  projectId: string;
  domainId: string;
}

/** A name no other test, worker or run uses. */
export const uniqueName = (label: string) =>
  `e2e-${label}-${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;

/**
 * Creates an account in the `default` project (and in `extraProjectIds`) and
 * registers its removal. Only a superadmin may create sessions on this server.
 */
export async function createAccount(
  cleanup: Cleanup,
  {
    role = 'USER',
    extraProjectIds = [],
  }: { role?: 'USER' | 'SUPERADMIN'; extraProjectIds?: string[] } = {},
): Promise<ScenarioAccount> {
  const { myUser } = await apiGql<{
    myUser: { domain: { entityId: string } };
  }>(`{ myUser { domain { entityId } } }`);
  const domainId = myUser.domain.entityId;
  const { adminProjects } = await apiGql<{
    adminProjects: { items: { entityId: string }[] };
  }>(
    `query ($domainId: UUID!) {
       adminProjects(
         filter: { domainId: { equals: $domainId }, name: { equals: "default" } }
         limit: 1
       ) { items { entityId } }
     }`,
    { domainId },
  );
  const projectId = adminProjects.items[0].entityId;
  const name = uniqueName('scn');
  const email = `${name}@lablup.com`;
  const password = `E2e!${randomBytes(12).toString('hex')}`;
  const { createUser } = await apiGql<{ createUser: { entityId: string } }>(
    `mutation ($input: CreateUserInput!) {
       createUser(input: $input) { entityId }
     }`,
    {
      input: {
        email,
        username: name,
        password,
        needPasswordChange: false,
        role,
        domainId,
        projectIds: [projectId, ...extraProjectIds],
      },
    },
  );
  cleanup(() => purgeUser(createUser.entityId));
  return { email, password, userId: createUser.entityId, projectId, domainId };
}

export const signIn = (
  page: Page,
  request: APIRequestContext,
  { email, password }: ScenarioAccount,
) => loginAsCreatedAccount(page, request, email, password);
