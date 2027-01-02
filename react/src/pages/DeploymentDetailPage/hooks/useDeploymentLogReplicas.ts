/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useDeploymentLogReplicasQuery } from '../../../__generated__/useDeploymentLogReplicasQuery.graphql';
import { useBAILogger } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

const PAGE_SIZE = 100;
// A longer name is cut in the middle; a v2 replica session is `replica-<uuid>`.
const NAME_LENGTH = 20;

interface FoundReplica {
  replicaId: string;
  sessionId: string | null;
  /** Of its session; `replica-<replicaId>` when it runs without one. */
  name: string | null;
  createdAt: string;
}

export interface DeploymentLogReplica extends FoundReplica {
  label: string;
}

/**
 * The replicas a deployment log names: the newest ones, and those of
 * `lineReplicaIds` that are not among them.
 */
export const useDeploymentLogReplicas = (
  deploymentId: string,
  lineReplicaIds: ReadonlyArray<string>,
) => {
  'use memo';
  const environment = useRelayEnvironment();
  const { logger } = useBAILogger();
  /** By replica id; `null` until the first read. */
  const [found, setFound] = useState<Readonly<
    Record<string, FoundReplica>
  > | null>(null);
  const askedRef = useRef(new Set<string>());
  // Ids whose look-up failed; the next refresh asks for them again.
  const failedRef = useRef<Array<string>>([]);

  const read = async (replicaIds?: ReadonlyArray<string>) => {
    try {
      // Also brings `terminatedAt` of the deployment up to date in the store.
      const data = await fetchQuery<useDeploymentLogReplicasQuery>(
        environment,
        graphql`
          query useDeploymentLogReplicasQuery(
            $deploymentId: UUID!
            $filter: ReplicaFilter
            $limit: Int!
          ) {
            deployment(id: $deploymentId) {
              id
              terminatedAt
              replicas(
                filter: $filter
                orderBy: [{ createdAt: DESC }]
                limit: $limit
              ) {
                items {
                  id
                  fieldId
                  sessionId
                  createdAt
                  session {
                    id
                    name
                  }
                }
              }
            }
          }
        `,
        {
          deploymentId,
          filter: replicaIds ? { fieldId: { in: replicaIds } } : null,
          limit: replicaIds?.length ?? PAGE_SIZE,
        },
        { fetchPolicy: 'network-only' },
      ).toPromise();
      const replicas: Record<string, FoundReplica> = {};
      for (const replica of data?.deployment?.replicas.items ?? []) {
        replicas[replica.fieldId] = {
          replicaId: replica.fieldId,
          sessionId: replica.sessionId ?? null,
          name: replica.sessionId
            ? (replica.session?.name ?? null)
            : `replica-${replica.fieldId}`,
          createdAt: replica.createdAt,
        };
      }
      return replicas;
    } catch (error) {
      logger.warn('Failed to read the replicas', error);
      return null;
    }
  };

  const keep = (replicas: Record<string, FoundReplica> | null) => {
    if (replicas) setFound((previous) => ({ ...previous, ...replicas }));
  };

  const lookUp = (replicaIds: ReadonlyArray<string>) => {
    for (const chunk of _.chunk(replicaIds, PAGE_SIZE)) {
      void read(chunk).then((replicas) => {
        keep(replicas);
        if (!replicas) failedRef.current.push(...chunk);
      });
    }
  };

  const reload = async () => {
    const failed = failedRef.current.splice(0);
    const newest = await read();
    keep(newest);
    lookUp(failed.filter((id) => !newest?.[id]));
  };

  const start = useEffectEvent(() => {
    void read().then(keep);
  });
  useEffect(() => {
    start();
  }, [deploymentId]);

  const missing = found
    ? _.uniq(lineReplicaIds).filter((id) => !found[id])
    : [];
  // An id is looked up here once; only a failed look-up is repeated.
  const lookUpMissing = useEffectEvent(() => {
    const ids = missing.filter((id) => !askedRef.current.has(id));
    ids.forEach((id) => askedRef.current.add(id));
    lookUp(ids);
  });
  const missingKey = missing.join();
  useEffect(() => {
    lookUpMissing();
  }, [missingKey]);

  const shortName = ({ name, sessionId, replicaId }: FoundReplica) =>
    !name
      ? (sessionId ?? replicaId).slice(0, 8)
      : name.length > NAME_LENGTH
        ? `${name.slice(0, 8)}…${name.slice(-6)}`
        : name;
  const nameCounts = _.countBy(_.values(found), shortName);
  const replicas: ReadonlyArray<DeploymentLogReplica> = _.orderBy(
    _.values(found),
    'createdAt',
    'desc',
  ).map((replica) => ({
    ...replica,
    label:
      nameCounts[shortName(replica)] > 1
        ? `${shortName(replica)} (${(replica.sessionId ?? replica.replicaId).slice(-6)})`
        : shortName(replica),
  }));

  return {
    replicas,
    /** `sessionId` is the line's, for a replica that was not read. */
    labelOf: (replicaId: string, sessionId?: string | null) =>
      _.find(replicas, { replicaId })?.label ??
      (sessionId ?? replicaId).slice(0, 8),
    reload,
  };
};
