/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRecentReplicaListQuery } from '../../../__generated__/DeploymentRecentReplicaListQuery.graphql';
import type { DeploymentRevisionDetail_revision$key } from '../../../__generated__/DeploymentRevisionDetail_revision.graphql';
import ContainerLogModalWithLazyQueryLoader from '../../../components/ComputeSessionNodeItems/ContainerLogModalWithLazyQueryLoader';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import SessionDetailDrawer from '../../../components/SessionDetailDrawer';
import { ProjectContextOrNull } from '../../../types/projectContext';
import ReplicaStatusBadge, { type ReplicaStatus } from './ReplicaStatusBadge';
import { Divider } from '@lablup/ui-common/Divider';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Link } from '@lablup/ui-common/Link';
import {
  BAICard,
  BAIFlex,
  BAIId,
  BAIIntervalView,
  BAIText,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  toGlobalId,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const RECENT_REPLICA_LIMIT = 5;
// A relative time ("3 minutes ago") is worked out again this often.
const RELATIVE_TIME_TICK_MS = 30_000;

interface DeploymentRecentReplicaListProps {
  /** Relay global id of the deployment. */
  deploymentId: string;
  fetchKey: string;
  /** Passed to the session drawer (ADR 0001). */
  project: ProjectContextOrNull;
}

const DeploymentRecentReplicaList: React.FC<
  DeploymentRecentReplicaListProps
> = ({ deploymentId, fetchKey, project }) => {
  const { t } = useTranslation();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );
  const [logSessionId, setLogSessionId] = useState<string | null>(null);
  const [drawerRevision, setDrawerRevision] = useState<{
    id: string;
    frgmt: DeploymentRevisionDetail_revision$key;
  } | null>(null);
  const [isPendingLogOpen, startLogOpenTransition] = useTransition();

  const { deployment } = useLazyLoadQuery<DeploymentRecentReplicaListQuery>(
    graphql`
      query DeploymentRecentReplicaListQuery($deploymentId: ID!, $limit: Int!) {
        deployment(id: $deploymentId) {
          ...DeploymentRecentReplicasCard_deployment
          currentRevision {
            id
          }
          deployingRevision {
            id
          }
          replicas(
            filter: { status: { notIn: [TERMINATED] } }
            orderBy: [{ field: CREATED_AT, direction: DESC }]
            limit: $limit
            offset: 0
          ) {
            edges {
              node {
                id
                fieldId
                status
                healthStatus
                createdAt
                revision {
                  id
                  fieldId
                  revisionNumber
                  ...DeploymentRevisionDetail_revision
                }
                sessionV2 {
                  id
                  entityId
                }
              }
            }
          }
        }
      }
    `,
    { deploymentId, limit: RECENT_REPLICA_LIMIT },
    {
      fetchKey,
      fetchPolicy:
        fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
    },
  );

  const replicas = deployment?.replicas?.edges.map((edge) => edge.node) ?? [];

  return (
    <>
      {replicas.length === 0 ? (
        <EmptyState
          isCompact
          title={t('deployment.events.NoCurrentReplicas')}
        />
      ) : (
        <BAIFlex direction="column" align="stretch" gap="xs" role="list">
          {replicas.map((replica) => {
            const session = replica.sessionV2;
            const revision = replica.revision;
            return (
              <BAICard key={replica.id} size="small" role="listitem">
                <BAIFlex justify="between" align="center" gap="sm">
                  <BAIFlex
                    direction="column"
                    align="start"
                    gap="xxs"
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    <BAIFlex gap="xs" align="center" wrap="wrap">
                      <BAIId uuid={replica.fieldId} />
                      {revision && (
                        <BAIText type="secondary">
                          <Link
                            size="sm"
                            onClick={() =>
                              setDrawerRevision({
                                id: revision.id,
                                frgmt: revision,
                              })
                            }
                          >
                            {`#${revision.revisionNumber}`}
                          </Link>
                          &nbsp;(
                          <BAIId uuid={revision.fieldId} type="secondary" />)
                        </BAIText>
                      )}
                      <BAIText type="secondary">
                        <BAIIntervalView
                          callback={() =>
                            t('deployment.events.ReplicaCreated', {
                              time: dayjs(replica.createdAt).fromNow(),
                            })
                          }
                          delay={RELATIVE_TIME_TICK_MS}
                          triggerKey={replica.createdAt}
                        />
                      </BAIText>
                    </BAIFlex>
                    {session && (
                      <BAIFlex gap="xs" align="stretch">
                        <Link
                          size="sm"
                          onClick={() => setSelectedSessionId(session.entityId)}
                        >
                          {t('general.Session')}
                        </Link>
                        {/* `height: 100%` resolves to 0 in an auto-height row. */}
                        <Divider
                          orientation="vertical"
                          style={{ height: 'auto' }}
                        />
                        <Link
                          size="sm"
                          onClick={() =>
                            startLogOpenTransition(() =>
                              setLogSessionId(session.entityId),
                            )
                          }
                        >
                          {t('deployment.events.ReplicaLogs')}
                        </Link>
                      </BAIFlex>
                    )}
                  </BAIFlex>
                  {/* Health is the replica's answer once it runs; the lifecycle
                      status shows only while it is not running yet or any more. */}
                  <BAIFlex
                    direction="column"
                    align="end"
                    gap="xxs"
                    style={{ flexShrink: 0 }}
                  >
                    {replica.status !== 'RUNNING' && (
                      <ReplicaStatusBadge
                        status={replica.status as ReplicaStatus}
                      />
                    )}
                    <ReplicaStatusBadge
                      status={replica.healthStatus as ReplicaStatus}
                    />
                  </BAIFlex>
                </BAIFlex>
              </BAICard>
            );
          })}
        </BAIFlex>
      )}
      <BAIUnmountAfterClose>
        <SessionDetailDrawer
          open={!!selectedSessionId}
          sessionId={selectedSessionId ?? undefined}
          project={project}
          onClose={() => setSelectedSessionId(null)}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          open={!!drawerRevision}
          revisionFrgmt={drawerRevision?.frgmt}
          status={
            !drawerRevision
              ? undefined
              : drawerRevision.id === deployment?.currentRevision?.id
                ? 'current'
                : drawerRevision.id === deployment?.deployingRevision?.id
                  ? 'deploying'
                  : 'none'
          }
          onClose={() => setDrawerRevision(null)}
        />
      </BAIUnmountAfterClose>
      <Suspense fallback={null}>
        <ContainerLogModalWithLazyQueryLoader
          open={!!logSessionId || isPendingLogOpen}
          loading={isPendingLogOpen}
          sessionId={
            logSessionId
              ? toGlobalId('ComputeSessionNode', logSessionId)
              : undefined
          }
          onRequestClose={() => setLogSessionId(null)}
        />
      </Suspense>
    </>
  );
};

export default DeploymentRecentReplicaList;
