/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRecentReplicaListQuery } from '../../../__generated__/DeploymentRecentReplicaListQuery.graphql';
import SessionDetailDrawer from '../../../components/SessionDetailDrawer';
import { ProjectContextOrNull } from '../../../types/projectContext';
import ReplicaStatusBadge, { type ReplicaStatus } from './ReplicaStatusBadge';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Link } from '@lablup/ui-common/Link';
import { List, ListItem } from '@lablup/ui-common/List';
import {
  BAIFlex,
  BAIId,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const RECENT_REPLICA_LIMIT = 5;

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
  'use memo';
  const { t } = useTranslation();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );

  const { deployment } = useLazyLoadQuery<DeploymentRecentReplicaListQuery>(
    graphql`
      query DeploymentRecentReplicaListQuery($deploymentId: ID!, $limit: Int!) {
        deployment(id: $deploymentId) {
          replicas(
            filter: { status: { notIn: [TERMINATED, FAILED_TO_START] } }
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
                  revisionNumber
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
        <List hasDividers density="compact" edge="flush">
          {replicas.map((replica) => {
            const createdAt = dayjs(replica.createdAt).fromNow();
            const session = replica.sessionV2;
            return (
              <ListItem
                key={replica.id}
                label={<BAIId uuid={replica.fieldId} />}
                description={
                  replica.revision
                    ? t('deployment.events.ReplicaRevisionCreated', {
                        revisionNumber: replica.revision.revisionNumber,
                        time: createdAt,
                      })
                    : t('deployment.events.ReplicaCreated', {
                        time: createdAt,
                      })
                }
                endContent={
                  <BAIFlex gap="xs" align="center" justify="end" wrap="wrap">
                    <ReplicaStatusBadge
                      status={replica.status as ReplicaStatus}
                    />
                    <ReplicaStatusBadge
                      status={replica.healthStatus as ReplicaStatus}
                    />
                    {session && (
                      <Link
                        onClick={() => setSelectedSessionId(session.entityId)}
                      >
                        {t('general.Session')}
                      </Link>
                    )}
                  </BAIFlex>
                }
              />
            );
          })}
        </List>
      )}
      <BAIUnmountAfterClose>
        <SessionDetailDrawer
          open={!!selectedSessionId}
          sessionId={selectedSessionId ?? undefined}
          project={project}
          onClose={() => setSelectedSessionId(null)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default DeploymentRecentReplicaList;
