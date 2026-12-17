/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import { useModelStoreProjectQuery } from '../__generated__/useModelStoreProjectQuery.graphql';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * Returns the id and name of the caller's active MODEL_STORE project, or nulls
 * when the caller has none. Assumes one model store per domain; reads the
 * caller's project memberships.
 */
export const useModelStoreProject = () => {
  'use memo';
  const baiClient = useSuspendedBackendaiClient();
  const userId: string = baiClient.user_uuid;

  const data = useLazyLoadQuery<useModelStoreProjectQuery>(
    graphql`
      query useModelStoreProjectQuery($userId: UUID!) {
        scopedProjects(
          scope: { userIds: [$userId] }
          filter: { type: { equals: MODEL_STORE } }
          limit: 1
        ) @catch(to: RESULT) {
          items {
            id
            entityId
            name
          }
        }
      }
    `,
    { userId },
    {
      fetchPolicy: 'store-or-network',
    },
  );

  const modelStoreProject =
    (data.scopedProjects?.ok === true
      ? data.scopedProjects.value?.items?.[0]
      : null) ?? null;

  return {
    id: modelStoreProject?.entityId ?? null,
    name: modelStoreProject?.name ?? null,
  };
};
