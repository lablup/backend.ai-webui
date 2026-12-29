/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useScopedAuditLogUserEmailsQuery } from '../__generated__/useScopedAuditLogUserEmailsQuery.graphql';
import { useCurrentUserInfo } from './backendai';
import { useEffectiveUserRole } from './useIsDomainAdmin';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** Where the requesters of an audit log are searched. */
export interface AuditLogUserScope {
  projectId?: string | null;
  domainId?: string | null;
}

const userEmailsQuery = graphql`
  query useScopedAuditLogUserEmailsQuery(
    $ids: [UUID!]!
    $userScope: UserScope!
    $readAdminUsers: Boolean!
    $readScopedUsers: Boolean!
  ) {
    adminUsers(filter: { entityId: { in: $ids } }, limit: 100)
      @include(if: $readAdminUsers)
      @catch(to: NULL) {
      items {
        entityId
        email
      }
    }
    scopedUsers(
      orderBy: [{ email: ASC }]
      scope: $userScope
      filter: { entityId: { in: $ids } }
      limit: 100
    ) @include(if: $readScopedUsers) @catch(to: NULL) {
      items {
        entityId
        email
      }
    }
  }
`;

/**
 * The emails of the requesters of the page. The viewer's own is always there;
 * others come from a user search, and one the viewer cannot read has no entry.
 */
export const useScopedAuditLogUserEmails = (
  ids: string[],
  { projectId, domainId }: AuditLogUserScope,
) => {
  'use memo';
  const [currentUser] = useCurrentUserInfo();
  const userRole = useEffectiveUserRole();
  const isAdmin = userRole === 'superadmin' || userRole === 'monitor';
  // The search needs the permission on every scope it names, so it names one.
  const userScope =
    userRole === 'admin' && domainId
      ? { domainIds: [domainId] }
      : projectId
        ? { projectIds: [projectId] }
        : null;
  const deferredIds = useDeferredValue(ids);
  const readAdminUsers = !_.isEmpty(deferredIds) && isAdmin;
  const readScopedUsers = !_.isEmpty(deferredIds) && !isAdmin && !!userScope;
  const data = useLazyLoadQuery<useScopedAuditLogUserEmailsQuery>(
    userEmailsQuery,
    {
      ids: deferredIds,
      userScope: userScope ?? { projectIds: [] },
      readAdminUsers,
      readScopedUsers,
    },
    // No request when there is nothing to read: the table shows the UUIDs.
    {
      fetchPolicy:
        readAdminUsers || readScopedUsers ? 'store-or-network' : 'store-only',
    },
  );
  const users = isAdmin ? data.adminUsers : data.scopedUsers;
  return {
    [currentUser.uuid]: currentUser.email,
    ..._.fromPairs(_.map(users?.items, (user) => [user.entityId, user.email])),
  };
};
