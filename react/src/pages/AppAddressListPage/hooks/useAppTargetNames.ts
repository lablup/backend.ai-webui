/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useAppTargetNamesDeploymentQuery } from '../../../__generated__/useAppTargetNamesDeploymentQuery.graphql';
import type { useAppTargetNamesOwnQuery } from '../../../__generated__/useAppTargetNamesOwnQuery.graphql';
import type { useAppTargetNamesSessionQuery } from '../../../__generated__/useAppTargetNamesSessionQuery.graphql';
import { useTanQuery } from '../../../hooks/reactQueryAlias';
import { useQueryClient } from '@tanstack/react-query';
import * as _ from 'lodash-es';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

// A search the caller is refused answers `data: null`, which would take every other
// field of its request with it (ADR 0033), so each gate has a request of its own.
const ownNamesQuery = graphql`
  query useAppTargetNamesOwnQuery(
    $deploymentIds: [UUID!]!
    $deploymentLimit: Int!
    $skipDeployments: Boolean!
    $sessionIds: [UUID!]!
    $sessionLimit: Int!
    $skipSessions: Boolean!
  ) {
    myDeployments(
      filter: { entityId: { in: $deploymentIds } }
      limit: $deploymentLimit
    ) @skip(if: $skipDeployments) {
      items {
        entityId
        name
      }
    }
    mySessions(filter: { entityId: { in: $sessionIds } }, limit: $sessionLimit)
      @skip(if: $skipSessions) {
      items {
        entityId
        name
      }
    }
  }
`;

const deploymentNamesQuery = graphql`
  query useAppTargetNamesDeploymentQuery(
    $projectId: UUID!
    $ids: [UUID!]!
    $limit: Int!
  ) {
    scopedDeployments(
      scope: { projectIds: [$projectId] }
      filter: { entityId: { in: $ids } }
      limit: $limit
    ) {
      items {
        entityId
        name
      }
    }
  }
`;

const sessionNamesQuery = graphql`
  query useAppTargetNamesSessionQuery(
    $projectId: UUID!
    $ids: [UUID!]!
    $limit: Int!
  ) {
    scopedSessions(
      scope: { projectIds: [$projectId] }
      filter: { entityId: { in: $ids } }
      limit: $limit
    ) {
      items {
        entityId
        name
      }
    }
  }
`;

/**
 * The names of the sessions and deployments the apps open, by their ID, read
 * without suspending. A target that cannot be read has none.
 */
export const useAppTargetNames = (
  projectId: string,
  targets: ReadonlyArray<{
    readonly entityType: string;
    readonly entityId: string;
  }>,
) => {
  'use memo';
  const environment = useRelayEnvironment();
  const queryClient = useQueryClient();

  const idsOf = (entityType: string) =>
    _.sortBy(
      _.uniq(_.map(_.filter(targets, { entityType }), 'entityId')),
    ) as string[];
  const deploymentIds = idsOf('deployment');
  const sessionIds = idsOf('session');
  const projectNamesKey = ['appAddressTargetNames', projectId];
  const { data: names, isFetching: isFetchingNames } = useTanQuery({
    queryKey: [...projectNamesKey, deploymentIds, sessionIds],
    queryFn: async () => {
      // A refused or failed search names nothing; the others still do.
      const [own, deployments, sessions] = await Promise.all([
        fetchQuery<useAppTargetNamesOwnQuery>(environment, ownNamesQuery, {
          deploymentIds,
          deploymentLimit: deploymentIds.length,
          skipDeployments: !deploymentIds.length,
          sessionIds,
          sessionLimit: sessionIds.length,
          skipSessions: !sessionIds.length,
        })
          .toPromise()
          .catch(() => undefined),
        deploymentIds.length
          ? fetchQuery<useAppTargetNamesDeploymentQuery>(
              environment,
              deploymentNamesQuery,
              {
                projectId: projectId,
                ids: deploymentIds,
                limit: deploymentIds.length,
              },
            )
              .toPromise()
              .catch(() => undefined)
          : undefined,
        sessionIds.length
          ? fetchQuery<useAppTargetNamesSessionQuery>(
              environment,
              sessionNamesQuery,
              {
                projectId: projectId,
                ids: sessionIds,
                limit: sessionIds.length,
              },
            )
              .toPromise()
              .catch(() => undefined)
          : undefined,
      ]);
      const read = [
        ...(own?.myDeployments?.items ?? []),
        ...(own?.mySessions?.items ?? []),
        ...(deployments?.scopedDeployments?.items ?? []),
        ...(sessions?.scopedSessions?.items ?? []),
      ];
      const known = queryClient.getQueriesData<Record<string, string>>({
        queryKey: projectNamesKey,
      });
      return Object.assign(
        {},
        ...known.map(([, data]) => data),
        Object.fromEntries(
          read.map((target) => [target.entityId, target.name]),
        ),
      ) as Record<string, string>;
    },
    enabled: deploymentIds.length + sessionIds.length > 0,
    // Names already read stay while the next page of the same project is read.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === projectId ? previous : undefined,
  });

  return { names, isFetchingNames };
};
