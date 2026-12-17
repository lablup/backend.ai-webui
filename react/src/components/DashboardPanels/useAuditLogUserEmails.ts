/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useAuditLogUserEmailsQuery } from '../../__generated__/useAuditLogUserEmailsQuery.graphql';
import { useCurrentUserRole } from '../../hooks/backendai';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The most requesters one page of audit logs can have. */
const USER_LIMIT = 100;

/**
 * The emails of the requesters of the rows shown: an administrator reads them with a user
 * search, anyone else only knows their own. A user without an entry shows the UUID only.
 */
export const useAuditLogUserEmails = (
  ids: ReadonlyArray<string>,
): Record<string, string> => {
  'use memo';
  const userRole = useCurrentUserRole();
  const isAdmin = userRole === 'superadmin' || userRole === 'monitor';
  const deferredIds = useDeferredValue(_.uniq(ids));
  const hasIds = !_.isEmpty(deferredIds);
  const data = useLazyLoadQuery<useAuditLogUserEmailsQuery>(
    graphql`
      query useAuditLogUserEmailsQuery(
        $ids: [UUID!]!
        $limit: Int!
        $readAdminUsers: Boolean!
        $readMine: Boolean!
      ) {
        adminUsers(filter: { entityId: { in: $ids } }, limit: $limit)
          @include(if: $readAdminUsers)
          @catch(to: NULL) {
          items {
            entityId
            email
          }
        }
        myUser @include(if: $readMine) @catch(to: NULL) {
          entityId
          email
        }
      }
    `,
    {
      ids: deferredIds,
      limit: USER_LIMIT,
      readAdminUsers: hasIds && isAdmin,
      readMine: hasIds && !isAdmin,
    },
    // Nothing to read: the table shows the UUIDs.
    { fetchPolicy: hasIds ? 'store-or-network' : 'store-only' },
  );
  return {
    ..._.fromPairs(
      (data.adminUsers?.items ?? []).map((user) => [user.entityId, user.email]),
    ),
    ...(data.myUser ? { [data.myUser.entityId]: data.myUser.email } : {}),
  };
};
