/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useModelStoreProjectQuery } from '../../../__generated__/useModelStoreProjectQuery.graphql';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useRefreshedLazyLoadQuery } from 'backend.ai-ui';
import { graphql } from 'react-relay';

/**
 * Returns the id and name of the caller's active MODEL_STORE project, or nulls
 * when the caller has none. Assumes one model store per domain; reads the
 * caller's project memberships.
 */
export const useModelStoreProject = () => {
  const baiClient = useSuspendedBackendaiClient();
  const userId: string = baiClient.user_uuid;

  const data = useRefreshedLazyLoadQuery<useModelStoreProjectQuery>(
    graphql`
      query useModelStoreProjectQuery($userId: UUID!) {
        scopedProjectsV2(
          scope: { user: [{ value: $userId }] }
          filter: { type: { equals: MODEL_STORE }, isActive: true }
        ) @catch(to: RESULT) {
          edges {
            node {
              id
              entityId
              basicInfo {
                name
              }
            }
          }
        }
      }
    `,
    { userId },
  );

  const modelStoreProject =
    (data.scopedProjectsV2?.ok === true
      ? data.scopedProjectsV2.value?.edges?.[0]?.node
      : null) ?? null;

  return {
    id: modelStoreProject?.entityId ?? null,
    name: modelStoreProject?.basicInfo?.name ?? null,
  };
};
