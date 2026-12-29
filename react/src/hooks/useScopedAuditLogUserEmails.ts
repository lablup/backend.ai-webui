/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useScopedAuditLogUserEmailsQuery } from '../__generated__/useScopedAuditLogUserEmailsQuery.graphql';
import { useCurrentUserInfo } from './backendai';
import { useSuspenseTanQuery } from './reactQueryAlias';
import { useEffectiveUserRole } from './useIsDomainAdmin';
import { useBAILogger, useUpdateEffect } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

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
  /** The fetch key of the log's refresh; a failed search is asked again then. */
  fetchKey: string | undefined,
) => {
  'use memo';
  const environment = useRelayEnvironment();
  const { logger } = useBAILogger();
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
  const variables = {
    ids: deferredIds,
    userScope: userScope ?? { projectIds: [] },
    readAdminUsers,
    readScopedUsers,
  };
  // Not `useLazyLoadQuery`: a refused search answers `data: null`, which Relay
  // throws past `@catch`, and the audit log rows must stay.
  const { data, refetch } = useSuspenseTanQuery<
    useScopedAuditLogUserEmailsQuery['response'] | 'failed' | null
  >({
    queryKey: ['auditLogUserEmails', currentUser.uuid, variables],
    queryFn: async () => {
      // Nothing to read: the table shows the UUIDs.
      if (!readAdminUsers && !readScopedUsers) return null;
      try {
        return (
          (await fetchQuery<useScopedAuditLogUserEmailsQuery>(
            environment,
            userEmailsQuery,
            variables,
            { fetchPolicy: 'network-only' },
          ).toPromise()) ?? null
        );
      } catch (error) {
        // An expired session is for the error boundaries.
        if ((error as Error).name === 'AuthorizationError') throw error;
        logger.warn('Failed to read the audit log requester emails', error);
        return 'failed';
      }
    },
  });
  // Not the `fetchKey` of `useSuspenseTanQuery`, which shows the fallback again.
  useUpdateEffect(() => {
    if (data === 'failed') refetch();
  }, [fetchKey]);
  const answer = data === 'failed' ? null : data;
  const users = isAdmin ? answer?.adminUsers : answer?.scopedUsers;
  return {
    [currentUser.uuid]: currentUser.email,
    ..._.fromPairs(_.map(users?.items, (user) => [user.entityId, user.email])),
  };
};
