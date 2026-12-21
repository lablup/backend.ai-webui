/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useIsDomainAdminQuery } from '../__generated__/useIsDomainAdminQuery.graphql';
import type { UserRole } from '../helper/userRole';
import { useCurrentUserRole } from './backendai';
import { useCurrentDomain, useSuspendedBackendaiClient } from './index';
import { useSuspenseTanQuery } from './reactQueryAlias';
import { graphql, fetchQuery, useRelayEnvironment } from 'react-relay';
import type { IEnvironment } from 'relay-runtime';

/**
 * Asks whether the caller holds `scope_admin` on the domain scope. Only a role
 * attached to the domain scope itself carries the permission; a superadmin or
 * a monitor does not hold it. `@catch(to: RESULT)` makes a failed query read
 * as no permission.
 */
export const isDomainAdminQuery = graphql`
  query useIsDomainAdminQuery($domainId: UUID!) {
    domainAdminPermissions: myHeldPermissions(
      input: {
        items: [
          { scopeType: "domain", scopeId: $domainId, entityType: "scope_admin" }
        ]
      }
    ) @catch(to: RESULT) {
      items {
        permissions
      }
    }
  }
`;

export type DomainAdminPermissions = Pick<
  useIsDomainAdminQuery['response'],
  'domainAdminPermissions'
>['domainAdminPermissions'];

/** `true` when the result holds at least one permission bit. */
export const holdsDomainAdmin = (
  result: DomainAdminPermissions | null | undefined,
): boolean =>
  result?.ok === true &&
  result.value.items.some((item) => item.permissions.length > 0);

/**
 * Reads `isDomainAdminQuery`. Any failure (network, 5xx, GraphQL error) reads
 * as not a domain admin.
 */
export const fetchIsDomainAdmin = async (
  environment: IEnvironment,
  domainId: string,
): Promise<boolean> =>
  readIsDomainAdmin(environment, domainId).catch(() => false);

// The Relay store key has no user, so the read always goes to the network.
const readIsDomainAdmin = async (
  environment: IEnvironment,
  domainId: string,
): Promise<boolean> =>
  holdsDomainAdmin(
    (
      await fetchQuery<useIsDomainAdminQuery>(
        environment,
        isDomainAdminQuery,
        { domainId },
        { fetchPolicy: 'network-only' },
      ).toPromise()
    )?.domainAdminPermissions,
  );

/**
 * Whether the user holds `scope_admin` on the own domain scope.
 * A superadmin has no such bit: decide a superadmin by `is_superadmin`, which
 * skips the query here. The permission is read once per login; a change of
 * the roles shows after a reload.
 */
export const useIsDomainAdmin = (): boolean => {
  'use memo';
  const baiClient = useSuspendedBackendaiClient();
  const environment = useRelayEnvironment();
  const { id: domainId } = useCurrentDomain();
  const isSuperAdmin = !!baiClient?.is_superadmin;
  const { data } = useSuspenseTanQuery<boolean | 'failed'>({
    queryKey: ['isDomainAdmin', baiClient?.user_uuid, domainId, isSuperAdmin],
    queryFn: async () => {
      if (isSuperAdmin || !domainId) return false;
      try {
        return await readIsDomainAdmin(environment, domainId);
      } catch {
        return 'failed';
      }
    },
    // An answer holds for the login. A failure reads as not an admin and is
    // asked again on the next mount.
    staleTime: (query) => (query.state.data === 'failed' ? 0 : Infinity),
  });
  return data === true;
};

/** Whether the account is a superadmin (`is_superadmin`). */
export const useIsSuperAdmin = (): boolean => {
  'use memo';
  return !!useSuspendedBackendaiClient()?.is_superadmin;
};

/**
 * The viewer's role for the screens that still branch on `UserRole`. A
 * superadmin and a monitor keep the role of the account; any other user is
 * `admin` only while holding `scope_admin` on the own domain, so a user whose
 * role value is ADMIN without that permission reads as `user`.
 */
export const useEffectiveUserRole = (): UserRole => {
  'use memo';
  const role = useCurrentUserRole();
  const isDomainAdmin = useIsDomainAdmin();
  if (role === 'superadmin' || role === 'monitor') return role;
  return isDomainAdmin ? 'admin' : 'user';
};
