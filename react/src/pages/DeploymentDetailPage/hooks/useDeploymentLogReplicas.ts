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
  sessionId: string;
  name: string | null;
  /** Current and earlier ones, sorted; empty when none can be read. */
  kernelIds: ReadonlyArray<string>;
  createdAt: string;
}

export interface DeploymentLogReplica extends FoundReplica {
  label: string;
}

/**
 * The replicas a deployment log names: the newest ones, and those of
 * `lineSessionIds` that are not among them. What a log line knows of a replica
 * is its session, so the mapping between the two is only here.
 */
export const useDeploymentLogReplicas = (
  deploymentId: string,
  lineSessionIds: ReadonlyArray<string>,
) => {
  'use memo';
  const environment = useRelayEnvironment();
  const { logger } = useBAILogger();
  /** By session id; `null` until the first read. */
  const [found, setFound] = useState<Readonly<
    Record<string, FoundReplica>
  > | null>(null);
  const askedRef = useRef(new Set<string>());
  // Ids whose look-up failed; the next refresh asks for them again.
  const failedRef = useRef<Array<string>>([]);

  const read = async (sessionIds?: ReadonlyArray<string>) => {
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
                  sessionId
                  createdAt
                  session {
                    id
                    name
                    kernels(
                      filter: {
                        state: {
                          in: [
                            PENDING
                            PREPARING
                            PREPARED
                            CREATING
                            RUNNING
                            TERMINATING
                            TERMINATED
                            CANCELLED
                          ]
                        }
                      }
                      orderBy: [{ createdAt: DESC }]
                      limit: 1000
                    ) {
                      items {
                        fieldId
                      }
                    }
                  }
                }
              }
            }
          }
        `,
        {
          deploymentId,
          filter: sessionIds ? { sessionId: { in: sessionIds } } : null,
          limit: sessionIds?.length ?? PAGE_SIZE,
        },
        { fetchPolicy: 'network-only' },
      ).toPromise();
      const replicas: Record<string, FoundReplica> = {};
      for (const replica of data?.deployment?.replicas.items ?? []) {
        if (!replica.sessionId) continue;
        replicas[replica.sessionId] = {
          sessionId: replica.sessionId,
          name: replica.session?.name ?? null,
          kernelIds: (replica.session?.kernels.items ?? [])
            .map((kernel) => kernel.fieldId)
            .sort(),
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

  const lookUp = (sessionIds: ReadonlyArray<string>) => {
    for (const chunk of _.chunk(sessionIds, PAGE_SIZE)) {
      void read(chunk).then((replicas) => {
        keep(replicas);
        if (!replicas) failedRef.current.push(...chunk);
      });
    }
  };

  /** `selected` is read too when it is not among the newest replicas. */
  const reload = async (selected?: string) => {
    const failed = failedRef.current.splice(0);
    const newest = await read();
    keep(newest);
    lookUp(failed.filter((id) => !newest?.[id]));
    if (newest && selected && !newest[selected]) keep(await read([selected]));
  };

  const start = useEffectEvent(() => {
    void read().then(keep);
  });
  useEffect(() => {
    start();
  }, [deploymentId]);

  const missing = found
    ? _.uniq(lineSessionIds).filter((id) => !found[id])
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

  const shortName = ({ name, sessionId }: FoundReplica) =>
    !name
      ? sessionId.slice(0, 8)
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
        ? `${shortName(replica)} (${replica.sessionId.slice(-6)})`
        : shortName(replica),
  }));

  return {
    replicas,
    labelOf: (sessionId: string) =>
      _.find(replicas, { sessionId })?.label ?? sessionId.slice(0, 8),
    reload,
  };
};
