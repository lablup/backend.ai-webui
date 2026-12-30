/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useAppUpdatePermissionsQuery } from '../../../__generated__/useAppUpdatePermissionsQuery.graphql';
import { useTanQuery } from '../../../hooks/reactQueryAlias';
import * as _ from 'lodash-es';
import { useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

// Wait (ms) before a failed read is read again.
const RETRY_INTERVAL = 5000;

// The server's own decision for issuing and deleting a token of each app.
const permissionsQuery = graphql`
  query useAppUpdatePermissionsQuery($input: MyHeldPermissionsInput!) {
    myHeldPermissions(input: $input) {
      items {
        permissions
      }
    }
  }
`;

/**
 * Which apps the viewer holds `UPDATE` on: `asked` are the ingresses of the
 * answer, `updatable` those of them held. While other apps are read, the last
 * answer stands. A failed read throws unless that answer covers every app.
 */
export const useAppUpdatePermissions = (ingressIds: string[]) => {
  'use memo';
  const environment = useRelayEnvironment();
  const [lastAnswer, setLastAnswer] = useState<{
    asked: string[];
    updatable: string[];
  }>();
  const { data, error } = useTanQuery({
    queryKey: ['appAddressUpdatePermissions', ingressIds],
    queryFn: async () => {
      const response = await fetchQuery<useAppUpdatePermissionsQuery>(
        environment,
        permissionsQuery,
        {
          input: {
            items: ingressIds.map((scopeId) => ({
              scopeType: 'ingress',
              scopeId,
              entityType: 'ingress',
            })),
          },
        },
      ).toPromise();
      // The answers come in the order asked.
      return {
        asked: ingressIds,
        updatable: ingressIds.filter((_id, index) =>
          response?.myHeldPermissions.items[index]?.permissions.includes(
            'UPDATE',
          ),
        ),
      };
    },
    enabled: ingressIds.length > 0,
    refetchInterval: (query) =>
      query.state.status === 'error' ? RETRY_INTERVAL : false,
  });
  if (data && !_.isEqual(lastAnswer, data)) setLastAnswer(data);
  const answer = data ?? lastAnswer;
  // A failed read is not the absence of the permission. Not `throwOnError`,
  // which also keeps a new mount from reading again.
  if (error && _.difference(ingressIds, answer?.asked ?? []).length) {
    throw error;
  }
  return answer;
};
