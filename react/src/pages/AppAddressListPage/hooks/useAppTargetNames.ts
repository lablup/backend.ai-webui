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
import type { IEnvironment } from 'relay-runtime';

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

// The server refuses a `limit` over this.
const MAX_LIMIT = 100;

const readNames = async (
  environment: IEnvironment,
  projectId: string,
  deploymentIds: string[],
  sessionIds: string[],
) => {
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
            projectId,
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
            projectId,
            ids: sessionIds,
            limit: sessionIds.length,
          },
        )
          .toPromise()
          .catch(() => undefined)
      : undefined,
  ]);
  return [
    ...(own?.myDeployments?.items ?? []),
    ...(own?.mySessions?.items ?? []),
    ...(deployments?.scopedDeployments?.items ?? []),
    ...(sessions?.scopedSessions?.items ?? []),
  ];
};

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
      const known: Record<string, string> = Object.assign(
        {},
        ...queryClient
          .getQueriesData<Record<string, string>>({
            queryKey: projectNamesKey,
          })
          .map(([, data]) => data),
      );
      // Over one request's worth, the names read already are not asked again.
      const toAsk = (ids: string[]) =>
        ids.length > MAX_LIMIT ? ids.filter((id) => !(id in known)) : ids;
      const deploymentChunks = _.chunk(toAsk(deploymentIds), MAX_LIMIT);
      const sessionChunks = _.chunk(toAsk(sessionIds), MAX_LIMIT);
      const read = await Promise.all(
        _.range(Math.max(deploymentChunks.length, sessionChunks.length)).map(
          (i) =>
            readNames(
              environment,
              projectId,
              deploymentChunks[i] ?? [],
              sessionChunks[i] ?? [],
            ),
        ),
      );
      return {
        ...known,
        ...Object.fromEntries(
          _.flatten(read).map((target) => [target.entityId, target.name]),
        ),
      };
    },
    enabled: deploymentIds.length + sessionIds.length > 0,
    // Names already read stay while the next page of the same project is read.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === projectId ? previous : undefined,
  });

  return { names, isFetchingNames };
};
